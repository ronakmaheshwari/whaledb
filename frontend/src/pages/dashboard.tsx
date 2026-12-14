import * as React from "react"
import { Link } from "react-router-dom"
import {
  ArrowRightIcon,
  DatabaseIcon,
  FolderSimpleIcon,
  PlusIcon,
  PrinterIcon,
} from "@phosphor-icons/react"

import { WhaleMark } from "@/components/halftone/illustrations"
import { CreateProjectDialog } from "@/components/press/create-project-dialog"
import { EmptyState } from "@/components/press/empty-state"
import { ErrorAlert } from "@/components/press/error-alert"
import { PageHeader, SectionHeading } from "@/components/press/page-header"
import { ProjectCard } from "@/components/press/project-card"
import { useDocumentTitle } from "@/hooks/use-document-title"
import { useAuth } from "@/context/auth-context"
import { editionNumber } from "@/lib/format"
import { getDatabases, getProjects } from "@/lib/api"
import type { Project } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

type Stats = {
  projects: number
  databases: number
}

export function DashboardPage() {
  useDocumentTitle("Press floor")
  const { user } = useAuth()
  const [projects, setProjects] = React.useState<Project[]>([])
  const [counts, setCounts] = React.useState<Record<string, number>>({})
  const [stats, setStats] = React.useState<Stats>({ projects: 0, databases: 0 })
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const load = React.useCallback(async () => {
    try {
      const list = await getProjects()
      const entries = await Promise.all(
        list.map(async (project) => {
          try {
            const databases = await getDatabases(project.id)
            return [project.id, databases.length] as const
          } catch {
            return [project.id, 0] as const
          }
        })
      )
      const nextCounts = Object.fromEntries(entries)
      setProjects(list)
      setCounts(nextCounts)
      setStats({
        projects: list.length,
        databases: entries.reduce((total, [, count]) => total + count, 0),
      })
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to load the press floor."
      )
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    void load()
  }, [load])

  const retry = () => {
    setLoading(true)
    setError(null)
    void load()
  }

  const localName = user?.email?.split("@")[0] ?? "compositor"

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker={`Press floor · ${editionNumber()}`}
        title={`Good to see you, ${localName}.`}
        description="Every project, plate, and proof in one place. Start an imprint, open a database, or pull a connection sheet."
        actions={
          <CreateProjectDialog
            trigger={<Button variant="press" size="lg" />}
            onCreated={() => void load()}
          >
            <PlusIcon data-icon="inline-start" />
            New project
          </CreateProjectDialog>
        }
      />

      {error ? (
        <div className="flex flex-col gap-3">
          <ErrorAlert message={error} />
          <div>
            <Button variant="outline" onClick={retry}>
              Try the press again
            </Button>
          </div>
        </div>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Projects"
          value={loading ? "—" : String(stats.projects).padStart(2, "0")}
          hint="Imprints in the catalogue"
          icon={FolderSimpleIcon}
        />
        <StatCard
          label="Databases"
          value={loading ? "—" : String(stats.databases).padStart(2, "0")}
          hint="Plates across all projects"
          icon={DatabaseIcon}
        />
        <StatCard
          label="Edition"
          value="Newsprint"
          hint="Two inks · press blue + red"
          icon={PrinterIcon}
        />
      </section>

      <section className="flex flex-col gap-5">
        <SectionHeading
          kicker="Catalogue"
          title="Projects"
          description="Each project groups a set of Postgres plates under one imprint."
          actions={
            <Button
              variant="outline"
              render={<Link to="/docs#projects" />}
              nativeButton={false}
            >
              API reference
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          }
        />

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((index) => (
              <div
                key={index}
                className="flex flex-col gap-4 border border-border bg-card p-5"
              >
                <Skeleton className="size-9" />
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-3 w-1/3" />
                <Skeleton className="h-5 w-1/2" />
              </div>
            ))}
          </div>
        ) : projects.length === 0 ? (
          <EmptyState
            icon={<WhaleMark className="size-12" />}
            title="The catalogue is empty"
            description="Start a project to give your databases an imprint. A project can hold any number of plates."
            action={
              <CreateProjectDialog
                trigger={<Button variant="press" />}
                onCreated={() => void load()}
              >
                <PlusIcon data-icon="inline-start" />
                Start your first project
              </CreateProjectDialog>
            }
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {projects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                databaseCount={counts[project.id] ?? 0}
                onChanged={() => void load()}
              />
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-4 border-t border-border pt-6 sm:grid-cols-3">
        <Note
          label="Queued, not rushed"
          body="Provisioning, restarts, stops, and retirements are worker jobs with three attempts."
        />
        <Note
          label="One secret per plate"
          body="Open a database to copy its host, port, database name, and connection secret."
        />
        <Note
          label="Read the manual"
          body="The API reference covers authentication, projects, and the database lifecycle."
        />
      </section>
    </div>
  )
}

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string
  value: string
  hint: string
  icon: React.ComponentType<{ className?: string }>
}) {
  return (
    <div className="border border-border bg-card p-5 ring-1 ring-foreground/5">
      <div className="flex items-center justify-between">
        <span className="small-caps-label text-muted-foreground">{label}</span>
        <Icon className="size-4 text-press-red" />
      </div>
      <span className="mt-3 block font-heading text-3xl tracking-tight">
        {value}
      </span>
      <span className="mt-1 block font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">
        {hint}
      </span>
    </div>
  )
}

function Note({ label, body }: { label: string; body: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-heading text-base tracking-tight">{label}</span>
      <p className="text-xs/relaxed text-muted-foreground">{body}</p>
    </div>
  )
}
