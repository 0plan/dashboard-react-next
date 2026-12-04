import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import type { AnchorHTMLAttributes } from "react";

const route = vi.hoisted(() => ({ path: "/dashboard" }));

vi.mock("next/navigation", () => ({ usePathname: () => route.path }));
vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));
vi.mock("next-themes", () => ({
  useTheme: () => ({ resolvedTheme: "light", setTheme: vi.fn() }),
}));
vi.mock("./actions", () => ({ logout: vi.fn(), toggleLanguage: vi.fn() }));

import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { ConsoleLayout } from "./console-layout";

const labels: Record<string, string> = {
  appName: "웹 트래픽 대시보드",
  home: "관리 개요",
  console: "관리 콘솔",
  members: "회원 관리",
  sales: "매출 관리",
  site: "사이트 관리",
  directory: "회원 목록",
  registrations: "가입 현황",
  orders: "주문 내역",
  revenue: "매출 요약",
  settings: "기본 설정",
  notices: "공지 관리",
  theme: "테마 전환",
  language: "언어 변경",
  signOut: "로그아웃",
  openMenu: "메뉴 열기",
  closeMenu: "메뉴 닫기",
  toggleSidebar: "사이드바 접기/펼치기",
  breadcrumb: "Breadcrumb",
};

function renderAt(path: string) {
  route.path = path;
  return render(
    <ConsoleLayout labels={labels} userEmail="demo@example.com">
      <p>dashboard content</p>
    </ConsoleLayout>,
  );
}

afterEach(cleanup);

describe("console layout", () => {
  it("renders a single breadcrumb and a single desktop sidebar toggle", () => {
    const { container } = renderAt("/manage/members/list");

    expect(container.querySelectorAll(`nav[aria-label="${labels.breadcrumb}"]`)).toHaveLength(1);
    expect(container.querySelectorAll('[data-slot="sidebar-trigger"]')).toHaveLength(1);

    const trail = container.querySelector(`nav[aria-label="${labels.breadcrumb}"]`);
    expect(trail?.textContent).toContain(labels.home);
    expect(trail?.textContent).toContain(labels.members);
    expect(trail?.textContent).toContain(labels.directory);
  });

  it("labels navigation from translations instead of dictionary keys", () => {
    const { container } = renderAt("/manage/members/list");
    const sidebar = container.querySelector('[data-slot="sidebar"]');

    expect(sidebar?.textContent).toContain(labels.appName);
    expect(sidebar?.textContent).toContain(labels.home);
    expect(sidebar?.textContent).toContain(labels.directory);
    expect(sidebar?.textContent).not.toMatch(/appName|toggleSidebar|directory|members/);
  });

  it("highlights only the current page in the sidebar", () => {
    const { container } = renderAt("/manage/members/list");
    const sidebar = container.querySelector('[data-slot="sidebar"]');
    const active = sidebar?.querySelectorAll('[aria-current="page"]') ?? [];

    expect(active).toHaveLength(1);
    expect(active[0].textContent).toContain(labels.directory);
    expect(active[0].closest('[data-active="true"]')).not.toBeNull();
  });

  it("keeps the header account actions available", () => {
    renderAt("/dashboard");

    expect(screen.getByRole("button", { name: labels.toggleSidebar })).toBeTruthy();
    expect(screen.getByRole("button", { name: labels.theme })).toBeTruthy();
    expect(screen.getByRole("button", { name: labels.language })).toBeTruthy();
    expect(screen.getByRole("button", { name: labels.signOut })).toBeTruthy();
    expect(screen.getByText("demo@example.com")).toBeTruthy();
  });

  // Tailwind v4 drops v3's `w-[--var]` shorthand, collapsing the sidebar gap to 0 so it covers the page.
  it("sizes the sidebar with Tailwind v4 CSS variable syntax", () => {
    const { container } = renderAt("/dashboard");

    const v3Shorthand = [...container.querySelectorAll("[class]")]
      .flatMap((el) => el.getAttribute("class")!.split(/\s+/))
      .filter((cls) => cls.includes("-[--"));
    expect(v3Shorthand).toEqual([]);
  });

  it("labels the breadcrumb nav and the brand link from translations", () => {
    const { container } = renderAt("/dashboard");

    const trail = container.querySelector("nav[aria-label]");
    expect(trail?.getAttribute("aria-label")).toBe(labels.breadcrumb);

    const brand = container.querySelector('[data-slot="sidebar-header"] a');
    expect(brand?.getAttribute("aria-label")).toBe(labels.appName);
  });

  it("opens the sidebar group of the current page after navigating to it", () => {
    const view = renderAt("/manage/members/list");
    route.path = "/manage/sales/orders";
    view.rerender(
      <ConsoleLayout labels={labels} userEmail="demo@example.com">
        <p>dashboard content</p>
      </ConsoleLayout>,
    );

    const { container } = view;
    const sidebar = container.querySelector<HTMLElement>('[data-slot="sidebar"]')!;
    const salesGroup = within(sidebar).getByRole("button", { name: labels.sales });
    expect(salesGroup.getAttribute("aria-expanded")).toBe("true");
    expect(within(sidebar).getByText(labels.orders)).toBeTruthy();
  });

  it("gives the mobile drawer close button a 44px target", () => {
    render(
      <Sheet open>
        <SheetContent side="left" closeLabel={labels.closeMenu}>
          <SheetTitle>{labels.appName}</SheetTitle>
        </SheetContent>
      </Sheet>,
    );

    const close = screen.getByText(labels.closeMenu).closest("button");
    expect(close?.className).toContain("size-11");
  });
});
