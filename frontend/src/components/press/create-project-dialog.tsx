import * as React from "react"

import { createProject } from "@/lib/api"
import type { Project } from "@/lib/types"
import { ErrorAlert } from "@/components/press/error-alert"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"

export function CreateProjectDialog({
  trigger,
  children,
  onCreated,
}: {
  trigger: React.ReactElement
  children?: React.ReactNode
  onCreated?: (project: Project) => void
}) {
  const [open, setOpen] = React.useState(false)
  const [name, setName] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const valid = name.trim().length >= 3 && name.trim().length <= 64

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (!next) {
      setError(null)
      setName("")
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!valid) return

    setPending(true)
    setError(null)

    try {
      const project = await createProject(name.trim())
      toast.add({ title: "Project sent to press", description: project.name })
      setOpen(false)
      setName("")
      onCreated?.(project)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to create project.")
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={trigger}>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg">Start a new project</DialogTitle>
          <DialogDescription>
            A project groups database instances under one imprint. Names stay
            with your account.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <FieldGroup>
            <Field data-invalid={!valid && name.length > 0}>
              <FieldLabel htmlFor="project-name">Project name</FieldLabel>
              <Input
                id="project-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Field Notes"
                autoComplete="off"
                minLength={3}
                maxLength={64}
                required
                aria-invalid={!valid && name.length > 0}
              />
              <FieldDescription>
                Three to sixty-four characters. Use the edition name you will
                recognise later.
              </FieldDescription>
              {!valid && name.length > 0 ? (
                <FieldError>Use at least three characters.</FieldError>
              ) : null}
            </Field>
          </FieldGroup>

          {error ? <ErrorAlert message={error} /> : null}

          <DialogFooter>
            <DialogClose render={<Button variant="outline" type="button" />}>
              Cancel
            </DialogClose>
            <Button type="submit" variant="press" disabled={pending || !valid}>
              {pending ? <Spinner data-icon="inline-start" /> : null}
              Create project
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
