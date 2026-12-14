import type { ReactNode } from "react"

import { RegistrationMark } from "@/components/halftone/illustrations"
import { Separator } from "@/components/ui/separator"

export function Kicker({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <span className={className}>
      <span className="small-caps-label text-muted-foreground">{children}</span>
    </span>
  )
}

export function PageHeader({
  kicker,
  title,
  description,
  actions,
}: {
  kicker: string
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
}) {
  return (
    <header className="flex flex-col gap-5">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex max-w-2xl flex-col gap-2">
          <div className="flex items-center gap-2">
            <RegistrationMark className="size-4" />
            <Kicker>{kicker}</Kicker>
          </div>
          <h1 className="text-balance font-heading text-3xl leading-[1.05] tracking-tight text-foreground sm:text-4xl">
            {title}
          </h1>
          {description ? (
            <p className="max-w-xl text-sm/relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </div>
      <Separator className="bg-border" />
    </header>
  )
}

export function SectionHeading({
  kicker,
  title,
  description,
  actions,
}: {
  kicker?: string
  title: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-1">
        {kicker ? <Kicker>{kicker}</Kicker> : null}
        <h2 className="font-heading text-xl tracking-tight">{title}</h2>
        {description ? (
          <p className="text-xs/relaxed text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
  )
}
