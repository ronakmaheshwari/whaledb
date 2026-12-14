export type UserStatus =
  | "ACTIVE"
  | "INACTIVE"
  | "LOCKED"
  | "UNVERIFIED"
  | "DELETED"

export type User = {
  id: string
  email: string
  user_status: UserStatus
  created_at?: string
  updated_at?: string
}

export type Project = {
  id: string
  name: string
  user_id: string
}

export type DatabaseStatus =
  | "ACTIVE"
  | "INACTIVE"
  | "DELETED"
  | "PROVISIONING"

export type DatabaseSummary = {
  id: string
  name: string
}

export type DatabaseInstance = {
  id: string
  project_id: string
  name: string
  postgres_version: string
  container_id: string | null
  volume_name: string | null
  internal_hostname: string | null
  host_port: number
  secret_ref: string
  status: DatabaseStatus
  created_at?: string
  updated_at?: string
}

export type AuthTokens = {
  access_token: string
  token_type: string
}

export type ApiEnvelope<T = unknown> = {
  success: boolean
  message?: string
  data?: T
  error?: string
}
