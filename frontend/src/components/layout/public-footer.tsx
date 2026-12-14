import { Link } from "react-router-dom"

import { WhaleMark } from "@/components/halftone/illustrations"

const palette = [
  { name: "Newsprint", value: "#F5F0E6" },
  { name: "Press blue", value: "#1D3557" },
  { name: "Press red", value: "#E63946" },
  { name: "Steel", value: "#457B9D" },
]

export function PublicFooter() {
  return (
    <footer id="colophon" className="border-t border-border">
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-[1.6fr_1fr_1fr]">
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <WhaleMark className="size-10" />
            <div className="flex flex-col">
              <span className="font-heading text-xl tracking-tight">Whaledb</span>
              <span className="small-caps-label text-[9px] text-muted-foreground">
                Postgres press · Est. MMXXVI
              </span>
            </div>
          </div>
          <p className="max-w-sm text-sm/relaxed text-muted-foreground">
            Provision, pause, and retire Postgres instances with the patience of
            an offset press. One project per imprint, one database per plate.
          </p>
          <div className="flex flex-wrap gap-2">
            {palette.map((color) => (
              <span
                key={color.name}
                className="flex items-center gap-2 border border-border px-2 py-1"
              >
                <span
                  className="size-3 border border-foreground/20"
                  style={{ backgroundColor: color.value }}
                />
                <span className="font-mono text-[10px] text-muted-foreground">
                  {color.name} {color.value}
                </span>
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <span className="small-caps-label text-muted-foreground">Press</span>
          <Link className="w-fit text-sm hover:text-press-red" to="/">
            Front page
          </Link>
          <Link className="w-fit text-sm hover:text-press-red" to="/signup">
            Start a project
          </Link>
          <Link className="w-fit text-sm hover:text-press-red" to="/app">
            Press floor
          </Link>
          <Link className="w-fit text-sm hover:text-press-red" to="/login">
            Sign in
          </Link>
        </div>

        <div className="flex flex-col gap-3">
          <span className="small-caps-label text-muted-foreground">
            Resources
          </span>
          <Link className="w-fit text-sm hover:text-press-red" to="/docs">
            Documentation
          </Link>
          <Link className="w-fit text-sm hover:text-press-red" to="/docs#auth">
            Authentication
          </Link>
          <Link className="w-fit text-sm hover:text-press-red" to="/docs#databases">
            Database API
          </Link>
          <Link
            className="w-fit text-sm hover:text-press-red"
            to="/docs#openapi"
          >
            OpenAPI reference
          </Link>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-5 font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>© {new Date().getFullYear()} Whaledb</span>
          <span>Set in Fraunces &amp; Archivo · Printed in two inks</span>
          <span>Newsprint edition</span>
        </div>
      </div>
    </footer>
  )
}
