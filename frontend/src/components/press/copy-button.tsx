import * as React from "react"
import { CheckIcon, CopyIcon } from "@phosphor-icons/react"

import { toast } from "@/components/ui/toast"
import { Button } from "@/components/ui/button"

export function CopyButton({
  value,
  label = "value",
  className,
}: {
  value: string
  label?: string
  className?: string
}) {
  const [copied, setCopied] = React.useState(false)
  const timeout = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    return () => {
      if (timeout.current) clearTimeout(timeout.current)
    }
  }, [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      toast.add({ title: `Copied ${label} to the clipboard` })
      if (timeout.current) clearTimeout(timeout.current)
      timeout.current = setTimeout(() => setCopied(false), 1600)
    } catch {
      toast.add({ title: "Clipboard access was denied" })
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      className={className}
      onClick={copy}
      aria-label={`Copy ${label}`}
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
    </Button>
  )
}
