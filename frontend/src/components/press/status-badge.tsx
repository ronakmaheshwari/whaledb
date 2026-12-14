import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import type { DatabaseStatus } from "@/lib/types"

const labels: Record<DatabaseStatus, string> = {
  ACTIVE: "On press",
  INACTIVE: "Stopped",
  DELETED: "Retired",
  PROVISIONING: "Setting type",
}

const tones: Record<DatabaseStatus, string> = {
  ACTIVE: "border-primary bg-primary text-primary-foreground",
  INACTIVE: "border-border bg-transparent text-muted-foreground",
  DELETED:
    "border-border bg-transparent text-muted-foreground line-through decoration-1",
  PROVISIONING:
    "border-press-red/60 bg-accent text-accent-foreground",
}

export function DatabaseStatusBadge({
  status,
  className,
}: {
  status: DatabaseStatus
  className?: string
}) {
  return (
    <Badge
      variant="outline"
      className={cn("gap-1.5 font-mono uppercase", tones[status], className)}
    >
      {status === "PROVISIONING" ? (
        <Spinner className="size-2.5" />
      ) : (
        <span
          className={cn(
            "size-1.5 rounded-full",
            status === "ACTIVE" ? "bg-press-red" : "bg-current opacity-50"
          )}
        />
      )}
      {labels[status]}
    </Badge>
  )
}

export function StatusDot({ status }: { status: DatabaseStatus }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block size-2 rounded-full",
        status === "ACTIVE" && "bg-press-red",
        status === "INACTIVE" && "bg-steel",
        status === "PROVISIONING" && "bg-press-red/50",
        status === "DELETED" && "bg-muted-foreground/40"
      )}
    />
  )
}
