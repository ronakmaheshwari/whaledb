import * as React from "react"

import { createDatabase } from "@/lib/api"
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"

const versions = [
  { label: "PostgreSQL 18", value: "18" },
  { label: "PostgreSQL 17", value: "17" },
  { label: "PostgreSQL 16", value: "16" },
  { label: "PostgreSQL 15", value: "15" },
  { label: "PostgreSQL 14", value: "14" },
  { label: "PostgreSQL 13", value: "13" },
]

export function CreateDatabaseDialog({
  projectId,
  projectName,
  trigger,
  children,
  onCreated,
}: {
  projectId: string
  projectName?: string
  trigger: React.ReactElement
  children?: React.ReactNode
  onCreated?: () => void
}) {
  const [open, setOpen] = React.useState(false)
  const [name, setName] = React.useState("")
  const [version, setVersion] = React.useState("17")
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const trimmed = name.trim()
  const valid = trimmed.length >= 3 && trimmed.length <= 30

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (!next) {
      setError(null)
      setName("")
      setVersion("17")
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!valid) return

    setPending(true)
    setError(null)

    try {
      await createDatabase(projectId, {
        name: trimmed,
        postgres_version: version,
      })
      toast.add({
        title: "Database queued",
        description: "The press will provision it in a moment.",
      })
      setOpen(false)
      setName("")
      onCreated?.()
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to create database."
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={trigger}>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg">Set a new database</DialogTitle>
          <DialogDescription>
            {projectName
              ? `Add a Postgres instance to ${projectName}.`
              : "Add a Postgres instance to this project."}{" "}
            Each one receives its own container, volume, and port.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <FieldGroup>
            <Field data-invalid={!valid && name.length > 0}>
              <FieldLabel htmlFor="database-name">Database name</FieldLabel>
              <Input
                id="database-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="reader-archive"
                autoComplete="off"
                minLength={3}
                maxLength={30}
                required
                aria-invalid={!valid && name.length > 0}
              />
              <FieldDescription>
                Lowercase, short, and recognisable in the catalogue.
              </FieldDescription>
              {!valid && name.length > 0 ? (
                <FieldError>Use three to thirty characters.</FieldError>
              ) : null}
            </Field>

            <Field>
              <FieldLabel htmlFor="database-version">
                Postgres version
              </FieldLabel>
              <Select
                items={versions}
                value={version}
                onValueChange={(value) => setVersion(String(value))}
              >
                <SelectTrigger id="database-version" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false} side="bottom">
                  <SelectGroup>
                    {versions.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FieldDescription>
                The major version controls the image pulled onto the press.
              </FieldDescription>
            </Field>
          </FieldGroup>

          {error ? <ErrorAlert message={error} /> : null}

          <DialogFooter>
            <DialogClose render={<Button variant="outline" type="button" />}>
              Cancel
            </DialogClose>
            <Button type="submit" variant="press" disabled={pending || !valid}>
              {pending ? <Spinner data-icon="inline-start" /> : null}
              Queue database
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
