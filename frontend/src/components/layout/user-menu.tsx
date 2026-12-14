import { Link, useNavigate } from "react-router-dom"
import { GearIcon, SignOutIcon } from "@phosphor-icons/react"

import { useAuth } from "@/context/auth-context"
import { initials } from "@/lib/format"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SidebarMenuButton } from "@/components/ui/sidebar"

export function UserMenu() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const email = user?.email ?? "reader@whaledb"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <SidebarMenuButton
            size="lg"
            className="h-auto border border-transparent py-2 hover:border-border"
          />
        }
      >
        <Avatar size="sm">
          <AvatarFallback className="bg-primary font-mono text-[10px] text-primary-foreground">
            {initials(email)}
          </AvatarFallback>
        </Avatar>
        <span className="flex min-w-0 flex-col items-start leading-tight">
          <span className="truncate font-mono text-[11px]">{email}</span>
          <span className="small-caps-label text-[9px] text-muted-foreground">
            {user?.user_status ?? "Reader"}
          </span>
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="top" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="font-mono text-[10px] tracking-[0.14em] uppercase">
            Account
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem render={<Link to="/app/settings" />}>
            <GearIcon />
            Settings
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            onClick={() => {
              signOut()
              navigate("/")
            }}
          >
            <SignOutIcon />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
