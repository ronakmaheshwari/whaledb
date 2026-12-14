import * as React from "react"
import { Link, useLocation, useNavigate, useParams } from "react-router-dom"
import {
  ArrowsClockwiseIcon,
  EyeIcon,
  EyeSlashIcon,
  PauseIcon,
  TrashIcon,
} from "@phosphor-icons/react"

import { CopyButton } from "@/components/press/copy-button"
import { ErrorAlert } from "@/components/press/error-alert"
import { PageHeader } from "@/components/press/page-header"
import { DatabaseStatusBadge } from "@/components/press/status-badge"
import { useDocumentTitle } from "@/hooks/use-document-title"
import { useAuth } from "@/context/auth-context"
import {
  deleteDatabase,
  getDatabase,
  restartDatabase,
  stopDatabase,
} from "@/lib/api"
import { formatDateTime, shortId } from "@/lib/format"
import type { DatabaseInstance, DatabaseStatus } from "@/lib/types"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"

type Preview = {
  id: string
  name: string
  status?: DatabaseStatus
  version?: string
  hostPort?: number
  updatedAt?: string
  projectId?: string
}

export function DatabaseDetailPage() {
  const { databaseId = "" } = useParams<{ databaseId: string }>()
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const preview = (location.state as { preview?: Preview } | null)?.preview

  const [database, setDatabase] = React.useState<DatabaseInstance | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [pendingAction, setPendingAction] = React.useState<
    "restart" | "stop" | "delete" | null
  >(null)
  const [secretVisible, setSecretVisible] = React.useState(false)

  const displayName = database?.name ?? preview?.name ?? "Database"
  useDocumentTitle(displayName)

  const load = React.useCallback(
    async () => {
      if (!databaseId) return

      try {
        setDatabase(await getDatabase(databaseId))
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Unable to read this database."
        )
      } finally {
        setLoading(false)
      }
    },
    [databaseId]
  )

  const retry = () => {
    setLoading(true)
    setError(null)
    void load()
  }

  React.useEffect(() => {
    void load()
  }, [load])

  const status = database?.status ?? preview?.status

  React.useEffect(() => {
    if (status !== "PROVISIONING") return
    const timer = window.setInterval(() => {
      void load()
    }, 4000)
    return () => window.clearInterval(timer)
  }, [status, load])

  async function runAction(action: "restart" | "stop") {
    setPendingAction(action)

    try {
      if (action === "restart") {
        await restartDatabase(databaseId)
        toast.add({ title: "Restart queued" })
      } else {
        await stopDatabase(databaseId)
        toast.add({ title: "Stop queued" })
      }
      await load()
    } catch (cause) {
      toast.add({
        title: "Action could not be queued",
        description: cause instanceof Error ? cause.message : undefined,
      })
    } finally {
      setPendingAction(null)
    }
  }

  async function handleDelete() {
    setPendingAction("delete")

    try {
      await deleteDatabase(databaseId)
      toast.add({ title: "Retirement queued" })
      const projectId = database?.project_id ?? preview?.projectId
      navigate(projectId ? `/app/projects/${projectId}` : "/app")
    } catch (cause) {
      toast.add({
        title: "Could not retire the plate",
        description: cause instanceof Error ? cause.message : undefined,
      })
    } finally {
      setPendingAction(null)
    }
  }

  if (loading && !preview) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-16 w-full" />
        <div className="grid gap-5 lg:grid-cols-[1.4fr_0.6fr]">
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    )
  }

  if (error && !preview && !database) {
    return (
      <div className="flex flex-col gap-5">
        <ErrorAlert title="The proof is missing" message={error} />
        <div className="flex gap-2">
          <Button variant="outline" onClick={retry}>
            Retry
          </Button>
          <Button
            variant="ghost"
            render={<Link to="/app" />}
            nativeButton={false}
          >
            Back to the press floor
          </Button>
        </div>
      </div>
    )
  }

  const host = database?.internal_hostname ?? "Assigned on press"
  const port = database?.host_port ?? preview?.hostPort
  const version = database?.postgres_version ?? preview?.version
  const updated = database?.updated_at ?? preview?.updatedAt
  const username = user?.email ?? "postgres"
  const connection =
    database && database.status === "ACTIVE"
      ? `postgresql://${encodeURIComponent(username)}:${encodeURIComponent(
          database.secret_ref
        )}@${database.internal_hostname ?? "127.0.0.1"}:${
          database.host_port
        }/${encodeURIComponent(database.name)}`
      : null

  const isProvisioning = status === "PROVISIONING"
  const isDeleted = status === "DELETED"
  const canRestart = !isProvisioning && !isDeleted
  const canStop = status === "ACTIVE"
  const canDelete = !isProvisioning && !isDeleted
  const busy = pendingAction !== null

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        kicker={`Database · ${shortId(databaseId, 10)}`}
        title={
          <span className="flex flex-wrap items-center gap-3">
            {displayName}
            {status ? <DatabaseStatusBadge status={status} /> : null}
          </span>
        }
        description={
          version
            ? `A PostgreSQL ${version} plate in the ${shortId(
                database?.project_id ?? preview?.projectId,
                8
              )} project.`
            : "A PostgreSQL plate on the Whaledb press."
        }
        actions={
          <Button
            variant="outline"
            render={
              <Link
                to={
                  database?.project_id ?? preview?.projectId
                    ? `/app/projects/${
                        database?.project_id ?? preview?.projectId
                      }`
                    : "/app"
                }
              />
            }
            nativeButton={false}
          >
            Back to project
          </Button>
        }
      />

      {error ? <ErrorAlert message={error} /> : null}

      {isProvisioning ? (
        <Alert className="border-press-red/50 bg-accent">
          <Spinner className="text-press-red" />
          <AlertTitle>Setting type</AlertTitle>
          <AlertDescription>
            The worker is creating the container, volume, and port. This page
            refreshes itself every few seconds.
          </AlertDescription>
        </Alert>
      ) : null}

      {status === "INACTIVE" ? (
        <Alert className="border-border bg-card">
          <PauseIcon className="text-steel" />
          <AlertTitle>The plate is stopped</AlertTitle>
          <AlertDescription>
            Restart the database to resume connections. The volume is kept in
            place while the container is down.
          </AlertDescription>
        </Alert>
      ) : null}

      {isDeleted ? (
        <Alert variant="destructive" className="border-destructive/40 bg-accent">
          <TrashIcon />
          <AlertTitle>This plate has been retired</AlertTitle>
          <AlertDescription>
            No further lifecycle actions are available for this database.
          </AlertDescription>
        </Alert>
      ) : null}

      {status === "ACTIVE" ? (
        <Alert className="border-border bg-card">
          <span className="mt-1 block size-2 rounded-full bg-press-red" />
          <AlertTitle>On press</AlertTitle>
          <AlertDescription>
            The instance is healthy. Copy the connection sheet below to connect
            from your application.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[1.45fr_0.55fr]">
        <div className="flex flex-col gap-5">
          <Card className="press-edge-sm border border-border bg-card">
            <CardHeader>
              <CardTitle className="font-heading text-xl tracking-tight">
                Connection sheet
              </CardTitle>
              <CardDescription>
                The username is the account email used to create the plate.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {database ? (
                <>
                  <div className="grid gap-px border border-border bg-border sm:grid-cols-2">
                    <Field label="Host" value={host} copy={host} />
                    <Field
                      label="Port"
                      value={port ? String(port) : "—"}
                      copy={port ? String(port) : undefined}
                    />
                    <Field label="Database" value={database.name} copy={database.name} />
                    <Field label="User" value={username} copy={username} />
                    <Field
                      label="Secret"
                      value={
                        secretVisible
                          ? database.secret_ref
                          : "••••••••••••"
                      }
                      copy={database.secret_ref}
                      action={
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setSecretVisible((current) => !current)}
                          aria-label={
                            secretVisible ? "Hide secret" : "Show secret"
                          }
                        >
                          {secretVisible ? <EyeSlashIcon /> : <EyeIcon />}
                        </Button>
                      }
                    />
                    <Field
                      label="Version"
                      value={version ? `PostgreSQL ${version}` : "—"}
                    />
                  </div>

                  {connection ? (
                    <div className="border border-border bg-primary text-primary-foreground">
                      <div className="flex items-center justify-between border-b border-primary-foreground/20 px-3 py-2">
                        <span className="font-mono text-[10px] tracking-[0.16em] text-primary-foreground/60 uppercase">
                          Connection URI
                        </span>
                        <CopyButton
                          value={connection}
                          label="connection URI"
                          className="text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                        />
                      </div>
                      <pre className="overflow-x-auto p-3 font-mono text-[11px] leading-relaxed text-primary-foreground/85">
                        <code>{connection}</code>
                      </pre>
                    </div>
                  ) : (
                    <p className="border border-dashed border-border p-3 text-xs/relaxed text-muted-foreground">
                      The connection URI becomes available once the plate reads
                      On press.
                    </p>
                  )}
                </>
              ) : (
                <p className="text-sm/relaxed text-muted-foreground">
                  The press has not returned the full connection sheet yet. Try
                  again once the service is available.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-5">
          <Card className="border border-border bg-card">
            <CardHeader>
              <CardTitle className="font-heading text-lg tracking-tight">
                Lifecycle
              </CardTitle>
              <CardDescription>
                Actions are queued jobs with three attempts.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Button
                variant="outline"
                className="w-full justify-start"
                disabled={!canRestart || busy}
                onClick={() => void runAction("restart")}
              >
                {pendingAction === "restart" ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <ArrowsClockwiseIcon data-icon="inline-start" />
                )}
                Restart database
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                disabled={!canStop || busy}
                onClick={() => void runAction("stop")}
              >
                {pendingAction === "stop" ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <PauseIcon data-icon="inline-start" />
                )}
                Stop database
              </Button>

              <Separator className="my-1" />

              <AlertDialog>
                <AlertDialogTrigger
                  render={
                    <Button
                      variant="destructive"
                      className="w-full justify-start"
                      disabled={!canDelete || busy}
                    />
                  }
                >
                  <TrashIcon data-icon="inline-start" />
                  Retire database
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Retire this plate?</AlertDialogTitle>
                    <AlertDialogDescription>
                      The container and volume for {displayName} will be removed
                      by the worker. This cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel disabled={busy}>
                      Keep plate
                    </AlertDialogCancel>
                    <AlertDialogAction
                      variant="destructive"
                      disabled={busy}
                      onClick={(event) => {
                        event.preventDefault()
                        void handleDelete()
                      }}
                    >
                      {pendingAction === "delete" ? (
                        <Spinner data-icon="inline-start" />
                      ) : null}
                      Retire
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>

          <Card className="border border-border bg-card">
            <CardHeader>
              <CardTitle className="font-heading text-lg tracking-tight">
                Press record
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Record label="Status" value={status ?? "—"} />
              <Record
                label="Container"
                value={shortId(database?.container_id, 12)}
              />
              <Record label="Volume" value={database?.volume_name ?? "—"} />
              <Record
                label="Project"
                value={shortId(
                  database?.project_id ?? preview?.projectId,
                  12
                )}
              />
              <Record
                label="Created"
                value={formatDateTime(database?.created_at)}
              />
              <Record
                label="Updated"
                value={formatDateTime(updated)}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function Field({
  label,
  value,
  copy,
  action,
}: {
  label: string
  value: string
  copy?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1 bg-card p-3">
      <span className="small-caps-label text-[9px] text-muted-foreground">
        {label}
      </span>
      <span className="flex items-center gap-0.5">
        <span className="truncate font-mono text-[11px]">{value}</span>
        {copy ? <CopyButton value={copy} label={label} /> : null}
        {action}
      </span>
    </div>
  )
}

function Record({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border pb-1.5 last:border-b-0 last:pb-0">
      <span className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">
        {label}
      </span>
      <span className="truncate font-mono text-[11px]">{value}</span>
    </div>
  )
}
