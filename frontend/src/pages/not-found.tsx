import { Link } from "react-router-dom"
import { ArrowRightIcon } from "@phosphor-icons/react"

import {
  CardCatalogArt,
  RegistrationMark,
} from "@/components/halftone/illustrations"
import { PublicFooter } from "@/components/layout/public-footer"
import { PublicHeader } from "@/components/layout/public-header"
import { useDocumentTitle } from "@/hooks/use-document-title"
import { Button } from "@/components/ui/button"

export function NotFoundPage() {
  useDocumentTitle("Page not found")

  return (
    <div className="flex min-h-svh flex-col">
      <PublicHeader />

      <main className="flex flex-1 items-center justify-center px-4 py-14 sm:px-6">
        <div className="grid w-full max-w-5xl items-center gap-10 lg:grid-cols-[1fr_0.85fr]">
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-2">
              <RegistrationMark className="size-4" />
              <span className="small-caps-label text-press-red">
                Error 404 · Missing plate
              </span>
            </div>
            <h1 className="text-balance font-heading text-5xl leading-[0.95] tracking-tight sm:text-6xl">
              This plate never
              <br />
              reached the press.
            </h1>
            <p className="max-w-md text-sm/relaxed text-muted-foreground">
              The page was misplaced in the composing room, or it was retired
              with an older edition. Check the address, or head back to a page
              that still has ink on it.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="press"
                size="xl"
                render={<Link to="/" />}
                nativeButton={false}
              >
                Front page
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
              <Button
                variant="outline"
                size="xl"
                render={<Link to="/app" />}
                nativeButton={false}
              >
                Press floor
              </Button>
              <Button
                variant="ghost"
                size="xl"
                render={<Link to="/docs" />}
                nativeButton={false}
              >
                Documentation
              </Button>
            </div>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="relative w-full max-w-sm">
              <RegistrationMark className="absolute -top-2 -left-2 size-5" />
              <RegistrationMark className="absolute -right-2 -bottom-2 size-5" />
              <CardCatalogArt className="w-full" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="rotate-[-8deg] border-2 border-press-red bg-background px-3 py-1 font-mono text-lg tracking-[0.24em] text-press-red uppercase">
                  Not found
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  )
}
