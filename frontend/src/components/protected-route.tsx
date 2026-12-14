import { Navigate, Outlet, useLocation } from "react-router-dom"

import { WhaleMark } from "@/components/halftone/illustrations"
import { Spinner } from "@/components/ui/spinner"
import { useAuth } from "@/context/auth-context"

export function ProtectedRoute() {
  const { loading, isAuthenticated } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-4">
        <WhaleMark className="size-14" />
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
          <Spinner className="size-3" />
          Inking the press
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }

  return <Outlet />
}
