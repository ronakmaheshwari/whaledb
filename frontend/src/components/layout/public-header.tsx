import { Link } from "react-router-dom"
import { ArrowRightIcon, ListIcon } from "@phosphor-icons/react"

import { Logo } from "@/components/brand/logo"
import { ThemeToggle } from "@/components/press/theme-toggle"
import { useAuth } from "@/context/auth-context"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

const links = [
  { label: "The press", to: "/#press" },
  { label: "Process", to: "/#process" },
  { label: "Editions", to: "/#editions" },
  { label: "Docs", to: "/docs" },
]

export function PublicHeader() {
  const { isAuthenticated, loading } = useAuth()

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/92 backdrop-blur-sm">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="small-caps-label text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {loading ? null : isAuthenticated ? (
            <Button
              variant="press"
              render={<Link to="/app" />}
              nativeButton={false}
            >
              Press floor
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          ) : (
            <>
              <Button
                variant="ghost"
                className="hidden sm:inline-flex"
                render={<Link to="/login" />}
                nativeButton={false}
              >
                Sign in
              </Button>
              <Button
                variant="press"
                className="hidden sm:inline-flex"
                render={<Link to="/signup" />}
                nativeButton={false}
              >
                Start a project
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            </>
          )}

          <Sheet>
            <SheetTrigger
              render={<Button variant="ghost" size="icon-sm" />}
              className="md:hidden"
            >
              <ListIcon />
              <span className="sr-only">Open menu</span>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle className="font-heading text-base">
                  Index
                </SheetTitle>
                <SheetDescription>
                  Navigate the press and its documentation.
                </SheetDescription>
              </SheetHeader>
              <nav className="flex flex-col px-4" aria-label="Mobile">
                {links.map((link) => (
                  <SheetClose
                    key={link.to}
                    render={
                      <Link
                        to={link.to}
                        className="border-b border-border py-3 font-heading text-lg"
                      />
                    }
                  >
                    {link.label}
                  </SheetClose>
                ))}
                {isAuthenticated ? (
                  <SheetClose
                    render={
                      <Link
                        to="/app"
                        className="border-b border-border py-3 font-heading text-lg"
                      />
                    }
                  >
                    Press floor
                  </SheetClose>
                ) : (
                  <>
                    <SheetClose
                      render={
                        <Link
                          to="/login"
                          className="border-b border-border py-3 font-heading text-lg"
                        />
                      }
                    >
                      Sign in
                    </SheetClose>
                    <SheetClose
                      render={
                        <Link
                          to="/signup"
                          className="border-b border-border py-3 font-heading text-lg"
                        />
                      }
                    >
                      Start a project
                    </SheetClose>
                  </>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
