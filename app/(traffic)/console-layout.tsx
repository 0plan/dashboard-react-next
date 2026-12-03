"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { menu, managementPage } from "@/lib/console/menu";
import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarRail,
  SidebarTrigger,
  SidebarSeparator,
} from "@/components/ui/sidebar";

function Icon({ name }: { name: string }) {
  return <svg aria-hidden="true" className="console-icon"><use href={`/console-icons.svg#${name}`} /></svg>;
}

type NavProps = { path: string; labels: Record<string, string> };

function MenuItem({ page, path, labels }: { page: (typeof menu)[number]['pages'][number]; path: string; labels: Record<string, string> }) {
  const isActive = page.path === path;
  return (
    <SidebarMenuItem key={page.key}>
      <SidebarMenuButton asChild isActive={isActive} size="sm">
        <Link
          href={page.path}
          aria-current={isActive ? "page" : undefined}
          className="console-menu-link flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors"
        >
          <Icon name={page.key} />
          <span>{labels[page.key]}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function MenuGroup({ group, path, labels }: { group: (typeof menu)[number]; path: string; labels: Record<string, string> }) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const isOpen = typeof localStorage !== "undefined" && localStorage.getItem(`console.group.${group.key}`) !== "closed";

  useEffect(() => {
    if (detailsRef.current) detailsRef.current.open = isOpen;
  }, [isOpen]);

  function toggleGroup() {
    const nextOpen = !detailsRef.current?.open;
    try {
      localStorage.setItem(`console.group.${group.key}`, nextOpen ? "open" : "closed");
    } catch { /* localStorage unavailable */ }
  }

  return (
    <SidebarGroup key={group.key}>
      <details ref={detailsRef} className="console-menu-group" open={isOpen} onToggle={toggleGroup}>
        <summary className="console-menu-group-header">
          <Icon name={group.key} />
          <span>{labels[group.key]}</span>
        </summary>
        <ul className="console-menu-list">
          {group.pages.map(page => (
            <MenuItem key={page.key} page={page} path={path} labels={labels} />
          ))}
        </ul>
      </details>
    </SidebarGroup>
  );
}

function MenuTree({ path, labels }: NavProps) {
  return (
    <SidebarContent>
      <div className="console-brand mb-4">
        <Link href="/dashboard" className="console-home-link flex items-center gap-2">
          <Icon name="home" />
          <span>{labels.home}</span>
        </Link>
      </div>
      <SidebarSeparator />
      {menu.map(group => (
        <MenuGroup key={group.key} group={group} path={path} labels={labels} />
      ))}
    </SidebarContent>
  );
}

export function ConsoleLayout({ labels, children }: { labels: NavProps['labels']; children: ReactNode }) {
  const path = usePathname();
  const searchParams = useSearchParams();
  const rail = useRef<HTMLDetailsElement>(null);
  const drawer = useRef<HTMLElement>(null);
  const [railOpen, setRailOpenState] = useState<boolean>(() => {
    try { return localStorage.getItem("console.sidebar") !== "closed"; } catch { return true; }
  });
  const page = managementPage(path);
  const showConsole = path === "/dashboard" || Boolean(page);
  const sidebarOpen = searchParams.get("sidebar") !== "closed";

  useEffect(() => {
    try { if (rail.current) rail.current.open = railOpen; } catch { /* Native disclosure still works without storage. */ }
  }, [railOpen]);

  function setRail(open: boolean) {
    setRailOpenState(open);
    if (rail.current) rail.current.open = open;
    try { localStorage.setItem("console.sidebar", open ? "open" : "closed"); } catch { /* Optional preference. */ }
  }

  if (!showConsole) return children;
  const group = menu.find(item => item.pages.some(child => child.key === page?.key));

  return (
    <SidebarProvider defaultOpen={sidebarOpen}>
      <div className="console-layout">
        <aside className="console-rail">
          <details ref={rail} className="rail-toggle" open={railOpen}>
            <summary onClick={event => { event.preventDefault(); setRail(!railOpen); }}>
              <strong aria-hidden="true">{labels.console}</strong>
              <Icon name="panel" />
              <span className="sr-only">{railOpen ? labels.collapse : labels.expand}</span>
            </summary>
            <MenuTree path={page?.path ?? "/dashboard"} labels={labels} />
          </details>
          <SidebarRail className="hidden sm:flex" />
        </aside>
        <div className="console-body">
          <div className="console-trail">
            <button type="button" className="console-mobile-toggle" popoverTarget="console-drawer" aria-label={labels.openMenu}>
              <Icon name="menu" />
            </button>
            <span>{labels.console}</span><span aria-hidden="true">/</span><strong>{group ? labels[group.key] : labels.home}</strong>
            <SidebarTrigger className="ml-auto" />
          </div>
          {children}
        </div>
        <aside ref={drawer} id="console-drawer" popover="auto" aria-label={labels.console} className="console-drawer"
          onClick={event => { if ((event.target as Element).closest('a')) drawer.current?.hidePopover(); }}>
          <div className="drawer-title"><strong>{labels.console}</strong>
            <button type="button" popoverTarget="console-drawer" popoverTargetAction="hide" aria-label={labels.closeMenu}><Icon name="close" /></button>
          </div>
          <MenuTree path={page?.path ?? "/dashboard"} labels={labels} />
        </aside>
      </div>
    </SidebarProvider>
  );
}
