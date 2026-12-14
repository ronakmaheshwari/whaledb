import * as React from "react"
import { Link } from "react-router-dom"
import {
  ArrowRightIcon,
  DatabaseIcon,
  FolderSimpleIcon,
  TrashIcon,
} from "@phosphor-icons/react"

import { CopyButton } from "@/components/press/copy-button"
import { deleteProject } from "@/lib/api"
import { shortId } from "@/lib/format"
import type { Project } from "@/lib/types"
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
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"

export function ProjectCard({
  project,
  databaseCount,
  index,
  onChanged,
}: {
  project: Project
  databaseCount: number
  index: number
  onChanged: () => void
}) {
  const [pending, setPending] = React.useState(false)
  const [open, setOpen] = React.useState(false)

  async function handleDelete() {
    setPending(true)

    try {
      await deleteProject(project.id)
      toast.add({
        title: "Project retired",
        description: `${project.name} was removed from the catalogue.`,
      })
      setOpen(false)
      onChanged()
    } catch (cause) {
      toast.add({
        title: "Could not retire project",
        description: cause instanceof Error ? cause.message : undefined,
      })
    } finally {
      setPending(false)
    }
  }

  return (
    <Card className="press-edge-sm group border border-border bg-card transition-transform hover:-translate-y-0.5">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <span className="flex size-9 items-center justify-center bg-primary text-primary-foreground">
            <FolderSimpleIcon className="size-4.5" />
          </span>
          <span className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>
        <CardTitle className="mt-2 truncate font-heading text-xl tracking-tight">
          <Link to={`/app/projects/${project.id}`} className="hover:underline">
            {project.name}
          </Link>
        </CardTitle>
        <div className="flex items-center gap-0.5 text-muted-foreground">
          <span className="font-mono text-[10px] tracking-[0.12em]">
            {shortId(project.id, 12)}
          </span>
          <CopyButton value={project.id} label="project ID" />
        </div>
      </CardHeader>

      <CardContent>
        <Badge variant="secondary" className="gap-1.5 font-mono uppercase">
          <DatabaseIcon className="size-3" />
          {databaseCount} {databaseCount === 1 ? "database" : "databases"}
        </Badge>
      </CardContent>

      <CardFooter className="justify-between">
        <Button
          variant="ghost"
          size="sm"
          render={<Link to={`/app/projects/${project.id}`} />}
          nativeButton={false}
        >
          Open project
          <ArrowRightIcon data-icon="inline-end" />
        </Button>

        <AlertDialog open={open} onOpenChange={setOpen}>
          <AlertDialogTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Delete ${project.name}`}
              />
            }
          >
            <TrashIcon />
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Retire this project?</AlertDialogTitle>
              <AlertDialogDescription>
                {project.name} will be removed from the press floor. Its
                databases should be retired first; this cannot be undone from
                the interface.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={pending}>Keep project</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                disabled={pending}
                onClick={(event) => {
                  event.preventDefault()
                  void handleDelete()
                }}
              >
                {pending ? <Spinner data-icon="inline-start" /> : null}
                Retire project
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardFooter>
    </Card>
  )
}
