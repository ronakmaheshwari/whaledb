import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import { ArrowLeftIcon } from "@phosphor-icons/react"

import { Logo } from "@/components/brand/logo"
import {
  CardCatalogArt,
  IndexCardArt,
  RegistrationMark,
  TapeReelArt,
} from "@/components/halftone/illustrations"

const art = {
  catalog: { Component: CardCatalogArt, plate: "Plate 01", name: "The card catalogue" },
  tape: { Component: TapeReelArt, plate: "Plate 02", name: "The tape deck" },
  index: { Component: IndexCardArt, plate: "Plate 03", name: "The index card" },
}

export function AuthLayout({
  kicker,
  title,
  description,
  illustration = "catalog",
  quote = "Set it once. Pull it clean.",
  attribution = "The press room",
  children,
  footer,
}: {
  kicker: string
  title: string
  description: string
  illustration?: keyof typeof art
  quote?: string
  attribution?: string
  children: ReactNode
  footer?: ReactNode
}) {
  const plate = art[illustration]
  const Art = plate.Component

  return (
    <div className="grid min-h-svh lg:grid-cols-[1.05fr_0.95fr]">
      <div className="flex min-h-svh flex-col">
        <header className="flex items-center justify-between border-b border-border px-4 py-4 sm:px-8">
          <Logo />
          <Link
            to="/"
            className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase transition-colors hover:text-foreground"
          >
            <ArrowLeftIcon className="size-3.5" />
            Front page
          </Link>
        </header>

        <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
          <div className="flex w-full max-w-md flex-col gap-6">
            <div className="flex flex-col gap-2">
              <span className="small-caps-label text-press-red">{kicker}</span>
              <h1 className="text-balance font-heading text-3xl leading-tight tracking-tight sm:text-4xl">
                {title}
              </h1>
              <p className="text-sm/relaxed text-muted-foreground">
                {description}
              </p>
            </div>
            {children}
          </div>
        </main>

        <footer className="border-t border-border px-4 py-5 sm:px-8">
          {footer ?? (
            <p className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
              Whaledb · Newsprint edition · Two inks
            </p>
          )}
        </footer>
      </div>

      <aside className="relative hidden flex-col justify-between overflow-hidden border-l border-border bg-card px-10 py-8 lg:flex">
        <div className="halftone-blue pointer-events-none absolute -top-16 -right-16 size-64 opacity-15" />
        <div className="halftone-red pointer-events-none absolute -bottom-20 -left-16 size-64 opacity-15" />

        <div className="relative flex items-center justify-between">
          <span className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
            {plate.plate} · {plate.name}
          </span>
          <RegistrationMark className="size-5" />
        </div>

        <div className="relative flex flex-1 items-center justify-center py-8">
          <Art className="w-full max-w-md" />
        </div>

        <blockquote className="relative flex flex-col gap-2 border-t border-border pt-5">
          <p className="text-balance font-heading text-2xl leading-snug tracking-tight">
            “{quote}”
          </p>
          <footer className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
            — {attribution}
          </footer>
        </blockquote>
      </aside>
    </div>
  )
}
