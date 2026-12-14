import { WarningCircleIcon } from "@phosphor-icons/react"

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"

export function ErrorAlert({
  title = "The press jammed",
  message,
}: {
  title?: string
  message: string
}) {
  return (
    <Alert variant="destructive" className="border-destructive/50 bg-accent">
      <WarningCircleIcon />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  )
}
