"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Globe, LogOut, Menu, User } from "lucide-react";
import { menu, managementPage } from "@/lib/console/menu";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { logout, toggleLanguage } from "./actions";
import { BrandMark } from "./brand-mark";
import { ThemeButton } from "./theme-button";

function Icon({ name }: { name: string }) {
  return (
    <svg
      aria-hidden="true"
      className="size-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <use href={`/console-icons.svg#${name}`} />
    </svg>
  );
}

type NavProps = { path: string; labels: Record<string, string>; onNavigate?: () => void };

function MenuGroup({ group, path, labels, onNavigate }: NavProps & { group: (typeof menu)[number] }) {
  const { open, setOpen } = useSidebar();
  const hasActive = group.pages.some((page) => page.path === path);
  return (
    <SidebarGroup>
      {/* key로 경로가 바뀔 때마다 현재 그룹이 열리도록 초기화한다 */}
      <Collapsible key={path} defaultOpen={hasActive} className="group/collapsible">
        <SidebarMenu>
          <SidebarMenuItem>
            <CollapsibleTrigger asChild>
              <SidebarMenuButton
                className="h-9"
                aria-label={labels[group.key]}
                isActive={hasActive}
                onClick={() => { if (!open) setOpen(true); }}
              >
                <Icon name={group.key} />
                <span className="group-data-[collapsible=icon]:hidden">{labels[group.key]}</span>
                <ChevronDown className="ml-auto size-4 shrink-0 transition-transform group-data-[collapsible=icon]:hidden group-data-[state=open]/collapsible:rotate-180" />
              </SidebarMenuButton>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuSub>
                {group.pages.map((page) => {
                  const isActive = page.path === path;
                  return (
                    <SidebarMenuSubItem key={page.key}>
                      <SidebarMenuSubButton asChild isActive={isActive} className="h-9 px-3">
                        <Link
                          href={page.path}
                          aria-current={isActive ? "page" : undefined}
                          onClick={onNavigate}
                        >
                          <span>{labels[page.key]}</span>
                        </Link>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  );
                })}
              </SidebarMenuSub>
            </CollapsibleContent>
          </SidebarMenuItem>
        </SidebarMenu>
      </Collapsible>
    </SidebarGroup>
  );
}

function MenuTree({ path, labels, onNavigate }: NavProps) {
  return (
    <SidebarContent>
      <SidebarGroup>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={path === "/dashboard"} className="h-9">
              <Link
                href="/dashboard"
                aria-current={path === "/dashboard" ? "page" : undefined}
                onClick={onNavigate}
              >
                <Icon name="home" />
                <span>{labels.home}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
      <SidebarSeparator />
      {menu.map((group) => (
        <MenuGroup key={group.key} group={group} path={path} labels={labels} onNavigate={onNavigate} />
      ))}
    </SidebarContent>
  );
}

function Trail({ path, labels }: { path: string; labels: Record<string, string> }) {
  const page = managementPage(path);
  const group = menu.find((item) => item.pages.some((child) => child.path === page?.path));
  return (
    <Breadcrumb aria-label={labels.breadcrumb} className="hidden sm:block">
      <BreadcrumbList>
        <BreadcrumbItem>
          {page ? (
            <BreadcrumbLink asChild>
              <Link href="/dashboard">{labels.home}</Link>
            </BreadcrumbLink>
          ) : (
            <BreadcrumbPage>{labels.home}</BreadcrumbPage>
          )}
        </BreadcrumbItem>
        {group && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>{labels[group.key]}</BreadcrumbItem>
          </>
        )}
        {page && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{labels[page.key]}</BreadcrumbPage>
            </BreadcrumbItem>
          </>
        )}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export function ConsoleLayout({
  labels,
  userEmail,
  children,
}: {
  labels: Record<string, string>;
  userEmail: string;
  children: ReactNode;
}) {
  const path = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const current = managementPage(path)?.path ?? path;

  return (
    <div className="traffic-shell">
      <SidebarProvider>
        <Sidebar collapsible="icon">
          <SidebarHeader className="h-16 justify-center border-b border-sidebar-border px-3 group-data-[collapsible=icon]:px-0">
            <Link href="/dashboard" aria-label={labels.appName} className="flex items-center gap-2 overflow-hidden font-semibold">
              <BrandMark />
              <span className="truncate text-base group-data-[collapsible=icon]:hidden">{labels.appName}</span>
            </Link>
          </SidebarHeader>
          <MenuTree path={current} labels={labels} />
        </Sidebar>

        <SidebarInset>
          <header className="flex h-16 w-full shrink-0 items-center gap-2 border-b bg-card px-4 sm:px-6">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label={labels.openMenu}
            >
              <Menu className="size-5" />
            </Button>
            <SidebarTrigger label={labels.toggleSidebar} className="hidden h-9 w-9 md:inline-flex" />
            <Trail path={current} labels={labels} />
            <div className="ml-auto flex items-center gap-1">
              <ThemeButton label={labels.theme} />
              <form action={toggleLanguage}>
                <Button variant="ghost" size="icon" aria-label={labels.language} title={labels.language}>
                  <Globe className="size-4" />
                </Button>
              </form>
              <span className="hidden items-center gap-2 rounded-md border px-2.5 py-1.5 text-sm text-muted-foreground sm:flex">
                <User className="size-4" aria-hidden="true" />
                {userEmail}
              </span>
              <form action={logout}>
                <Button variant="ghost" size="icon" aria-label={labels.signOut} title={labels.signOut}>
                  <LogOut className="size-4" />
                </Button>
              </form>
            </div>
          </header>

          <div className="console-body">{children}</div>

          <footer className="traffic-footer px-4 sm:px-6">
            <span>{labels.appName}</span>
            <div>
              <a href="https://github.com/0plan/dashboard-react-next" target="_blank" rel="noreferrer">GitHub</a>
            </div>
          </footer>
        </SidebarInset>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent
            side="left"
            closeLabel={labels.closeMenu}
            aria-describedby={undefined}
            className="flex w-72 flex-col gap-0 border-r border-sidebar-border bg-sidebar p-0 text-sidebar-foreground"
          >
            <SheetTitle className="flex h-16 items-center gap-2 border-b border-sidebar-border px-4 text-base font-semibold">
              <BrandMark />
              <span className="truncate">{labels.appName}</span>
            </SheetTitle>
            <div className="min-h-0 flex-1 overflow-y-auto">
              <MenuTree path={current} labels={labels} onNavigate={() => setMobileOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
      </SidebarProvider>
    </div>
  );
}
