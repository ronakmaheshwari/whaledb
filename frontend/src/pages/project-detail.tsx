import * as React from "react"
import { Link, useParams } from "react-router-dom"
import {
  ArrowRightIcon,
  DatabaseIcon,
  PlusIcon,
} from "@phosphor-icons/react"

import { WhaleMark } from "@/components/halftone/illustrations"
import { CopyButton } from "@/components/press/copy-button"
import { CreateDatabaseDialog } from "@/components/press/create-database-dialog"
import { EmptyState } from "@/components/press/empty-state"
import { ErrorAlert } from "@/components/press/error-alert"
import { PageHeader, SectionHeading } from "@/components/press/page-header"
import { DatabaseStatusBadge } from "@/components/press/status-badge"
import { useDocumentTitle } from "@/hooks/use-document-title"
import { getDatabase, getDatabases, getProjects } from "@/lib/api"
import { formatDateTime, shortId } from "@/lib/format"
import type {
  DatabaseInstance,
  DatabaseStatus,
  Project,
} from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type Row = {
  id: string
  name: string
  status?: DatabaseStatus
  version?: string
  hostPort?: number
  updatedAt?: string
  projectId?: string
}

function toRow(database: DatabaseInstance): Row {
  return {
    id: database.id,
    name: database.name,
    status: database.status,
    version: database.postgres_version,
    hostPort: database.host_port,
    updatedAt: database.updated_at,
    projectId: database.project_id,
  }
}

export function ProjectDetailPage() {
  const { projectId = "" } = useParams<{ projectId: string }>()
  const [project, setProject] = React.useState<Project | null>(null)
  const [rows, setRows] = React.useState<Row[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  useDocumentTitle(project?.name ?? "Project")

  const load = React.useCallback(
    async () => {
      if (!projectId) return

      try {
        const [projects, summaries] = await Promise.all([
          getProjects(),
          getDatabases(projectId),
        ])
        const match = projects.find((item) => item.id === projectId) ?? null
        setProject(match)

        const details = await Promise.all(
          summaries.map(async (summary) => {
            try {
              return toRow(await getDatabase(summary.id))
            } catch {
              return {
                id: summary.id,
                name: summary.name,
                projectId,
              } satisfies Row
            }
          })
        )

        setRows(details)
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Unable to load this project."
        )
      } finally {
        setLoading(false)
      }
    },
    [projectId]
  )

  const retry = () => {
    setLoading(true)
    setError(null)
    void load()
  }

  React.useEffect(() => {
    void load()
  }, [load])

  React.useEffect(() => {
    const provisioning = rows.some((row) => row.status === "PROVISIONING")
    if (!provisioning) return

    const timer = window.setInterval(() => {
      void load()
    }, 4000)

    return () => window.clearInterval(timer)
  }, [rows, load])

  if (loading) {
    return <ProjectSkeleton />
  }

  if (!project && !error) {
    return (
      <EmptyState
        icon={<WhaleMark className="size-12" />}
        title="This project is not in the catalogue"
        description="It may have been retired, or it may belong to another account."
        action={
          <Button
            variant="press"
            render={<Link to="/app" />}
            nativeButton={false}
          >
            Back to the press floor
          </Button>
        }
      />
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker={`Project · ${shortId(project?.id, 10)}`}
        title={project?.name ?? "Project"}
        description="The Postgres plates filed under this imprint. Open a database to copy its connection sheet or run lifecycle actions."
        actions={
          project ? (
            <CreateDatabaseDialog
              projectId={project.id}
              projectName={project.name}
              trigger={<Button variant="press" size="lg" />}
              onCreated={() => void load()}
            >
              <PlusIcon data-icon="inline-start" />
              New database
            </CreateDatabaseDialog>
          ) : null
        }
      />

      {error ? (
        <div className="flex flex-col gap-3">
          <ErrorAlert message={error} />
          <div>
            <Button variant="outline" onClick={retry}>
              Retry
            </Button>
          </div>
        </div>
      ) : null}

      {project ? (
        <section className="flex flex-wrap items-center gap-x-8 gap-y-3 border border-border bg-card px-4 py-3">
          <Meta label="Imprint" value={project.name} />
          <Meta
            label="Project ID"
            value={shortId(project.id, 14)}
            copy={project.id}
          />
          <Meta label="Databases" value={String(rows.length)} />
          <Meta
            label="Account"
            value={shortId(project.user_id, 10)}
          />
        </section>
      ) : null}

      <section className="flex flex-col gap-5">
        <SectionHeading
          kicker="Plates"
          title="Databases"
          description="Statuses update automatically while a plate is being set."
          actions={
            <Button
              variant="outline"
              render={<Link to="/docs#databases" />}
              nativeButton={false}
            >
              Lifecycle API
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          }
        />

        {rows.length === 0 ? (
          <EmptyState
            icon={<DatabaseIcon className="size-10 text-press-blue" />}
            title="No plates on this project"
            description="Queue a Postgres instance to start printing. Pick a version from 13 to 18."
            action={
              project ? (
                <CreateDatabaseDialog
                  projectId={project.id}
                  projectName={project.name}
                  trigger={<Button variant="press" />}
                  onCreated={() => void load()}
                >
                  <PlusIcon data-icon="inline-start" />
                  Queue a database
                </CreateDatabaseDialog>
              ) : null
            }
          />
        ) : (
          <div className="border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-8 font-mono text-[10px] tracking-[0.14em] uppercase">
                    No.
                  </TableHead>
                  <TableHead className="font-mono text-[10px] tracking-[0.14em] uppercase">
                    Plate
                  </TableHead>
                  <TableHead className="font-mono text-[10px] tracking-[0.14em] uppercase">
                    Status
                  </TableHead>
                  <TableHead className="font-mono text-[10px] tracking-[0.14em] uppercase">
                    Version
                  </TableHead>
                  <TableHead className="font-mono text-[10px] tracking-[0.14em] uppercase">
                    Port
                  </TableHead>
                  <TableHead className="font-mono text-[10px] tracking-[0.14em] uppercase">
                    Updated
                  </TableHead>
                  <TableHead className="text-right font-mono text-[10px] tracking-[0.14em] uppercase">
                    Open
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row, index) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-mono text-[10px] text-muted-foreground">
                      {String(index + 1).padStart(2, "0")}
                    </TableCell>
                    <TableCell>
                      <Link
                        to={`/app/databases/${row.id}`}
                        state={{ preview: row }}
                        className="flex items-center gap-2.5 hover:underline"
                      >
                        <span className="flex size-7 items-center justify-center bg-primary text-primary-foreground">
                          <DatabaseIcon className="size-3.5" />
                        </span>
                        <span className="flex flex-col leading-tight">
                          <span className="font-heading text-sm">
                            {row.name}
                          </span>
                          <span className="font-mono text-[10px] text-muted-foreground">
                            {shortId(row.id, 10)}
                          </span>
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell>
                      {row.status ? (
                        <DatabaseStatusBadge status={row.status} />
                      ) : (
                        <span className="font-mono text-[10px] text-muted-foreground">
                          —
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-[11px]">
                      {row.version ? `v${row.version}` : "—"}
                    </TableCell>
                    <TableCell className="font-mono text-[11px]">
                      {row.hostPort ?? "—"}
                    </TableCell>
                    <TableCell className="font-mono text-[10px] text-muted-foreground">
                      {formatDateTime(row.updatedAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        render={
                          <Link
                            to={`/app/databases/${row.id}`}
                            state={{ preview: row }}
                          />
                        }
                        nativeButton={false}
                        aria-label={`Open ${row.name}`}
                      >
                        <ArrowRightIcon />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </div>
  )
}

function Meta({
  label,
  value,
  copy,
}: {
  label: string
  value: string
  copy?: string
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="small-caps-label text-[9px] text-muted-foreground">
        {label}
      </span>
      <span className="flex items-center gap-0.5 font-mono text-[11px]">
        <span className="truncate">{value}</span>
        {copy ? <CopyButton value={copy} label={label} /> : null}
      </span>
    </div>
  )
}

function ProjectSkeleton() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-72 w-full" />
    </div>
  )
}
