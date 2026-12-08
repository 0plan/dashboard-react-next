"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Globe, LogOut, PanelLeft, User } from "lucide-react";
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
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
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
    <Collapsible asChild defaultOpen className="group/collapsible">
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
            <ChevronRight className="ml-auto size-4 shrink-0 transition-transform group-data-[collapsible=icon]:hidden group-data-[state=open]/collapsible:rotate-90" />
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
    </Collapsible>
  );
}

function MenuTree({ path, labels, onNavigate }: NavProps) {
  return (
    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupLabel>{labels.console}</SidebarGroupLabel>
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
          {menu.map((group) => (
            <MenuGroup key={group.key} group={group} path={path} labels={labels} onNavigate={onNavigate} />
          ))}
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>
  );
}

function Trail({ path, labels }: { path: string; labels: Record<string, string> }) {
  const page = managementPage(path);
  const group = menu.find((item) => item.pages.some((child) => child.path === page?.path));
  return (
    <Breadcrumb aria-label={labels.breadcrumb} className="min-w-0">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link href="/dashboard">{labels.console}</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          {group ? labels[group.key] : <BreadcrumbPage>{labels.home}</BreadcrumbPage>}
        </BreadcrumbItem>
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
  children,
}: {
  labels: Record<string, string>;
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
          <header className="console-header">
            <div className="flex min-w-0 items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label={labels.openMenu}
            >
              <PanelLeft />
            </Button>
            <SidebarTrigger label={labels.toggleSidebar} className="hidden h-9 w-9 md:inline-flex" />
            <Trail path={current} labels={labels} />
            </div>
            <div className="flex items-center gap-2">
              <ThemeButton label={labels.theme} />
              <form action={toggleLanguage}>
                <Button variant="ghost" size="icon" aria-label={labels.language} title={labels.language}>
                  <Globe className="size-4" />
                </Button>
              </form>
              <div className="flex size-8 items-center justify-center overflow-hidden rounded-full bg-muted">
                <User className="size-5 text-muted-foreground" aria-hidden="true" />
              </div>
              <span className="hidden text-sm font-medium sm:block">{labels.admin}</span>
              <form action={logout}>
                <Button variant="ghost" size="icon" aria-label={labels.signOut} title={labels.signOut}>
                  <LogOut className="size-4" />
                </Button>
              </form>
            </div>
          </header>

          <div className="console-body">{children}</div>
        </SidebarInset>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent
            side="left"
            closeLabel={labels.closeMenu}
            aria-describedby={undefined}
            className="console-drawer flex w-72 flex-col gap-0 border-r border-sidebar-border bg-sidebar p-0 text-sidebar-foreground"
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
