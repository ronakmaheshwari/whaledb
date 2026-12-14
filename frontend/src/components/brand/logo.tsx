import { Link } from "react-router-dom"

import { WhaleMark } from "@/components/halftone/illustrations"
import { cn } from "@/lib/utils"

type LogoProps = {
  className?: string
  compact?: boolean
}

export function Logo({ className, compact = false }: LogoProps) {
  return (
    <Link
      to="/"
      className={cn("group flex items-center gap-2.5", className)}
      aria-label="Whaledb home"
    >
      <WhaleMark className="size-9 shrink-0 transition-transform group-hover:-rotate-6" />
      <span className="flex flex-col leading-none">
        <span className="font-heading text-lg font-semibold tracking-tight">
          Whaledb
        </span>
        {compact ? null : (
          <span className="small-caps-label mt-1 text-[9px] text-muted-foreground">
            Postgres press
          </span>
        )}
      </span>
    </Link>
  )
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "font-heading text-sm font-semibold tracking-tight",
        className
      )}
    >
      Whaledb
    </span>
  )
}
