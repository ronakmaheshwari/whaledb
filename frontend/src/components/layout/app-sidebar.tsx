import * as React from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import {
  BookOpenIcon,
  FolderSimpleIcon,
  GearIcon,
  PlusIcon,
  SquaresFourIcon,
} from "@phosphor-icons/react"

import { WhaleMark } from "@/components/halftone/illustrations"
import { CreateProjectDialog } from "@/components/press/create-project-dialog"
import { getProjects } from "@/lib/api"
import type { Project } from "@/lib/types"
import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { UserMenu } from "@/components/layout/user-menu"

const primary = [
  { label: "Press floor", to: "/app", icon: SquaresFourIcon },
  { label: "Documentation", to: "/docs", icon: BookOpenIcon },
  { label: "Settings", to: "/app/settings", icon: GearIcon },
]

export function AppSidebar() {
  const location = useLocation()
  const navigate = useNavigate()
  const [projects, setProjects] = React.useState<Project[]>([])

  React.useEffect(() => {
    let active = true

    getProjects()
      .then((next) => {
        if (active) setProjects(next)
      })
      .catch(() => {
        if (active) setProjects([])
      })

    return () => {
      active = false
    }
  }, [location.pathname])

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="gap-3 border-b border-sidebar-border">
        <Link
          to="/app"
          className="flex items-center gap-2.5 px-1 py-1"
          aria-label="Whaledb press floor"
        >
          <WhaleMark className="size-8 shrink-0" />
          <span className="flex flex-col leading-none group-data-[collapsible=icon]:hidden">
            <span className="font-heading text-base font-semibold tracking-tight">
              Whaledb
            </span>
            <span className="small-caps-label mt-0.5 text-[9px] text-muted-foreground">
              Press floor
            </span>
          </span>
        </Link>

        <CreateProjectDialog
          trigger={
            <Button
              variant="press"
              size="sm"
              className="w-full justify-start group-data-[collapsible=icon]:hidden"
            />
          }
          onCreated={(project) => navigate(`/app/projects/${project.id}`)}
        >
          <PlusIcon data-icon="inline-start" />
          New project
        </CreateProjectDialog>

        <CreateProjectDialog
          trigger={
            <Button
              variant="outline"
              size="icon-sm"
              className="mx-auto hidden group-data-[collapsible=icon]:flex"
            />
          }
          onCreated={(project) => navigate(`/app/projects/${project.id}`)}
        >
          <PlusIcon />
          <span className="sr-only">New project</span>
        </CreateProjectDialog>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {primary.map((item) => {
                const active =
                  item.to === "/app"
                    ? location.pathname === "/app"
                    : location.pathname.startsWith(item.to)
                return (
                  <SidebarMenuItem key={item.to}>
                    <SidebarMenuButton
                      isActive={active}
                      tooltip={item.label}
                      render={<Link to={item.to} />}
                    >
                      <item.icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        <SidebarGroup>
          <SidebarGroupLabel>Projects</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {projects.length === 0 ? (
                <p className="px-2 py-1.5 font-mono text-[10px] tracking-wide text-muted-foreground group-data-[collapsible=icon]:hidden">
                  No imprints yet.
                </p>
              ) : (
                projects.slice(0, 6).map((project) => (
                  <SidebarMenuItem key={project.id}>
                    <SidebarMenuButton
                      isActive={
                        location.pathname === `/app/projects/${project.id}`
                      }
                      tooltip={project.name}
                      render={<Link to={`/app/projects/${project.id}`} />}
                    >
                      <FolderSimpleIcon />
                      <span>{project.name}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <UserMenu />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
