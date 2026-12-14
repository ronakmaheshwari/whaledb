import type { DatabaseStatus, UserStatus } from "@/lib/types"

export function initials(value: string) {
  const source = value.trim()
  if (!source) return "W"

  const parts = source.split(/[\s@._-]+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }

  return source.slice(0, 2).toUpperCase()
}

export function shortId(value?: string | null, length = 8) {
  if (!value) return "—"
  return value.slice(0, length)
}

export function formatDate(value?: string | null) {
  if (!value) return "—"

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"

  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date)
}

export function formatDateTime(value?: string | null) {
  if (!value) return "—"

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"

  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)
}

export function editionNumber() {
  return new Intl.DateTimeFormat("en", {
    month: "long",
    day: "numeric",
    year: "numeric",
  })
    .format(new Date())
    .toUpperCase()
}

export function databaseStatusLabel(status: DatabaseStatus) {
  return {
    ACTIVE: "On press",
    INACTIVE: "Stopped",
    DELETED: "Retired",
    PROVISIONING: "Setting type",
  }[status]
}

export function userStatusLabel(status: UserStatus) {
  return {
    ACTIVE: "Active",
    INACTIVE: "Inactive",
    LOCKED: "Locked",
    UNVERIFIED: "Unverified",
    DELETED: "Deleted",
  }[status]
}

export function isBusyStatus(status?: DatabaseStatus) {
  return status === "PROVISIONING"
}

export function isTerminalStatus(status?: DatabaseStatus) {
  return status === "DELETED"
}
