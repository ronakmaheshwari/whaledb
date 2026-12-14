import { Fragment } from "react"
import { Link, Outlet, useLocation } from "react-router-dom"
import { LifebuoyIcon } from "@phosphor-icons/react"

import { AppSidebar } from "@/components/layout/app-sidebar"
import { ThemeToggle } from "@/components/press/theme-toggle"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

function useCrumbs() {
  const { pathname } = useLocation()

  if (pathname === "/app") {
    return [{ label: "Press floor" }]
  }
  if (pathname === "/app/settings") {
    return [{ label: "Press floor", to: "/app" }, { label: "Settings" }]
  }
  if (pathname.startsWith("/app/projects/")) {
    return [
      { label: "Press floor", to: "/app" },
      { label: "Project" },
    ]
  }
  if (pathname.startsWith("/app/databases/")) {
    return [
      { label: "Press floor", to: "/app" },
      { label: "Database" },
    ]
  }

  return [{ label: "Press floor", to: "/app" }, { label: "Page" }]
}

export function AppShell() {
  const crumbs = useCrumbs()

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-background/95 px-3 backdrop-blur-sm sm:px-5">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              {crumbs.map((crumb, index) => {
                const last = index === crumbs.length - 1
                return (
                  <Fragment key={`${crumb.label}-${index}`}>
                    {index > 0 ? <BreadcrumbSeparator /> : null}
                    <BreadcrumbItem>
                      {last || !crumb.to ? (
                        <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                      ) : (
                        <BreadcrumbLink render={<Link to={crumb.to} />}>
                          {crumb.label}
                        </BreadcrumbLink>
                      )}
                    </BreadcrumbItem>
                  </Fragment>
                )
              })}
            </BreadcrumbList>
          </Breadcrumb>
          <div className="ml-auto flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              render={<Link to="/docs" />}
              nativeButton={false}
              aria-label="Open documentation"
            >
              <LifebuoyIcon />
            </Button>
            <ThemeToggle />
          </div>
        </header>

        <div className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
            <Outlet />
          </div>
        </div>

        <footer className="border-t border-border px-4 py-4 sm:px-6">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase sm:flex-row sm:items-center sm:justify-between">
            <span>Whaledb · Postgres press</span>
            <span>Newsprint edition · Two inks</span>
          </div>
        </footer>
      </SidebarInset>
    </SidebarProvider>
  )
}
