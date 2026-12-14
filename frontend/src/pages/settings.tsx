import * as React from "react"
import { Link, useNavigate } from "react-router-dom"
import {
  CheckCircleIcon,
  DesktopIcon,
  MoonIcon,
  SignOutIcon,
  SunIcon,
  UserCircleIcon,
} from "@phosphor-icons/react"

import { PageHeader } from "@/components/press/page-header"
import { ErrorAlert } from "@/components/press/error-alert"
import { useDocumentTitle } from "@/hooks/use-document-title"
import { useAuth } from "@/context/auth-context"
import { useTheme } from "@/components/theme-provider"
import { forgotPassword } from "@/lib/api"
import { formatDate, initials, shortId, userStatusLabel } from "@/lib/format"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type ThemeValue = "light" | "dark" | "system"

export function SettingsPage() {
  useDocumentTitle("Settings")
  const { user, refreshUser, signOut } = useAuth()
  const { theme, setTheme } = useTheme()
  const navigate = useNavigate()
  const [refreshing, setRefreshing] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [resetSent, setResetSent] = React.useState(false)
  const [resetPending, setResetPending] = React.useState(false)
  const [resetError, setResetError] = React.useState<string | null>(null)

  async function handleRefresh() {
    setRefreshing(true)
    setError(null)
    try {
      await refreshUser()
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to refresh account."
      )
    } finally {
      setRefreshing(false)
    }
  }

  async function handleResetRequest() {
    if (!user?.email) return
    setResetPending(true)
    setResetError(null)
    setResetSent(false)

    try {
      await forgotPassword(user.email)
      setResetSent(true)
    } catch (cause) {
      setResetError(
        cause instanceof Error
          ? cause.message
          : "Unable to generate a reset token."
      )
    } finally {
      setResetPending(false)
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker="Account · Press settings"
        title="Settings"
        description="Your press pass, the edition you read, and the security of your account."
      />

      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="border border-border bg-card">
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <Avatar size="lg">
                  <AvatarFallback className="bg-primary font-mono text-xs text-primary-foreground">
                    {initials(user?.email ?? "reader")}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <CardTitle className="font-heading text-xl tracking-tight">
                    {user?.email ?? "Reader"}
                  </CardTitle>
                  <CardDescription>
                    {user?.user_status
                      ? userStatusLabel(user.user_status)
                      : "Loading account"}
                  </CardDescription>
                </div>
              </div>
              <Badge variant="outline" className="font-mono uppercase">
                Press pass
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid gap-px border border-border bg-border sm:grid-cols-2">
              <Detail
                label="Account ID"
                value={shortId(user?.id, 14)}
                mono
              />
              <Detail
                label="Status"
                value={
                  user?.user_status
                    ? userStatusLabel(user.user_status)
                    : "—"
                }
              />
              <Detail label="Created" value={formatDate(user?.created_at)} />
              <Detail
                label="Updated"
                value={formatDate(user?.updated_at)}
              />
            </div>

            {error ? <ErrorAlert message={error} /> : null}

            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => void handleRefresh()}
                disabled={refreshing}
              >
                {refreshing ? <Spinner data-icon="inline-start" /> : null}
                Refresh account
              </Button>
              <Button
                variant="ghost"
                render={<Link to="/app" />}
                nativeButton={false}
              >
                Back to press floor
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border bg-card">
          <CardHeader>
            <CardTitle className="font-heading text-xl tracking-tight">
              Edition
            </CardTitle>
            <CardDescription>
              Choose how the press reads. Newsprint is the default; Night is
              the same two inks reversed.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <ToggleGroup
              className="w-full"
              value={[theme]}
              onValueChange={(value) => {
                const next = value[0]
                if (next) setTheme(next as ThemeValue)
              }}
            >
              <ToggleGroupItem value="light" className="flex-1 gap-2">
                <SunIcon />
                Day
              </ToggleGroupItem>
              <ToggleGroupItem value="dark" className="flex-1 gap-2">
                <MoonIcon />
                Night
              </ToggleGroupItem>
              <ToggleGroupItem value="system" className="flex-1 gap-2">
                <DesktopIcon />
                System
              </ToggleGroupItem>
            </ToggleGroup>
            <div className="flex items-center gap-2 border border-border p-3">
              <div className="flex flex-1 flex-col gap-1">
                <span className="font-heading text-sm">Newsprint palette</span>
                <span className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">
                  Press blue · press red · steel
                </span>
              </div>
              <div className="flex">
                {["#F5F0E6", "#1D3557", "#E63946", "#457B9D"].map((color) => (
                  <span
                    key={color}
                    className="size-6 border border-foreground/15"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border bg-card lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-heading text-xl tracking-tight">
              Security
            </CardTitle>
            <CardDescription>
              Reset a forgotten password or close the press pass on this device.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {resetSent ? (
              <Alert className="border-border bg-background">
                <CheckCircleIcon className="text-steel" />
                <AlertTitle>Reset token generated</AlertTitle>
                <AlertDescription>
                  A reset token was written for {user?.email}. Use it on the
                  reset page together with a new password.
                </AlertDescription>
              </Alert>
            ) : null}

            {resetError ? <ErrorAlert message={resetError} /> : null}

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                onClick={() => void handleResetRequest()}
                disabled={resetPending || !user?.email}
              >
                {resetPending ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <UserCircleIcon data-icon="inline-start" />
                )}
                Request password reset
              </Button>
              <Button
                variant="ghost"
                render={<Link to="/reset-password" />}
                nativeButton={false}
              >
                Enter a reset token
              </Button>
            </div>

            <Separator />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-0.5">
                <span className="font-heading text-sm">Sign out of Whaledb</span>
                <span className="text-xs/relaxed text-muted-foreground">
                  The token is removed from this browser. Your databases keep
                  running.
                </span>
              </div>
              <Button
                variant="destructive"
                onClick={() => {
                  signOut()
                  navigate("/")
                }}
              >
                <SignOutIcon data-icon="inline-start" />
                Sign out
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function Detail({
  label,
  value,
  mono = false,
}: {
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <div className="flex flex-col gap-1 bg-card p-3">
      <span className="small-caps-label text-[9px] text-muted-foreground">
        {label}
      </span>
      <span className={mono ? "font-mono text-[11px]" : "text-sm"}>{value}</span>
    </div>
  )
}
