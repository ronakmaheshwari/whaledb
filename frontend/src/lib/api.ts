import type {
  ApiEnvelope,
  AuthTokens,
  DatabaseInstance,
  DatabaseSummary,
  Project,
  User,
} from "@/lib/types"

const API_BASE = (import.meta.env.VITE_API_URL ?? "/api/v1").replace(/\/$/, "")
const TOKEN_KEY = "whaledb.token"
export const UNAUTHORIZED_EVENT = "whaledb:unauthorized"

export class ApiError extends Error {
  status: number

  constructor(message: string, status = 0) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE" | "PUT"
  body?: unknown
  auth?: boolean
}

async function request<T>(
  path: string,
  { method = "GET", body, auth = true }: RequestOptions = {}
): Promise<ApiEnvelope<T>> {
  const headers = new Headers({ Accept: "application/json" })

  if (body !== undefined) {
    headers.set("Content-Type", "application/json")
  }

  const token = getToken()
  if (auth && token) {
    headers.set("Authorization", `Bearer ${token}`)
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(
      "The press room is unreachable. Check that the API is running.",
      0
    )
  }

  if (response.status === 401) {
    clearToken()
    window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
  }

  if (response.status === 204) {
    return { success: true }
  }

  const text = await response.text()
  let payload: unknown

  if (text) {
    try {
      payload = JSON.parse(text)
    } catch {
      payload = undefined
    }
  }

  const envelope = payload as ApiEnvelope<T> | undefined

  if (!response.ok || envelope?.success === false) {
    throw new ApiError(
      envelope?.message ??
        envelope?.error ??
        `The press returned an error (${response.status}).`,
      response.status
    )
  }

  return envelope ?? { success: true }
}

function requireData<T>(envelope: ApiEnvelope<T>, fallback: string): T {
  if (envelope.data === undefined || envelope.data === null) {
    throw new ApiError(fallback, 0)
  }
  return envelope.data
}

export async function signup(email: string, password: string) {
  const response = await request<AuthTokens>("/user/signup", {
    method: "POST",
    body: { email, password },
    auth: false,
  })
  return requireData(response, "The account was created but no token returned.")
}

export async function login(email: string, password: string) {
  const response = await request<AuthTokens>("/user/login", {
    method: "POST",
    body: { email, password },
    auth: false,
  })
  return requireData(response, "The login response did not include a token.")
}

export async function getMe() {
  const response = await request<User>("/user/")
  return requireData(response, "Unable to read the current account.")
}

export async function forgotPassword(email: string) {
  return request<never>("/user/forget-password", {
    method: "POST",
    body: { email },
    auth: false,
  })
}

export async function resetPassword(token: string, newPassword: string) {
  return request<never>("/user/reset-password", {
    method: "POST",
    body: { token, new_password: newPassword },
    auth: false,
  })
}

export async function getProjects() {
  const response = await request<Project[]>("/project/")
  return response.data ?? []
}

export async function getProject(projectId: string) {
  const response = await request<Project>(`/project/${projectId}`)
  return requireData(response, "The project could not be found.")
}

export async function createProject(name: string) {
  const response = await request<Project>("/project/add", {
    method: "POST",
    body: { name },
  })
  return requireData(response, "The project was created but not returned.")
}

export async function deleteProject(projectId: string) {
  return request<never>(`/project/${projectId}`, { method: "DELETE" })
}

export async function getDatabases(projectId: string) {
  const response = await request<DatabaseSummary[]>(
    `/projects/${projectId}/databases`
  )
  return response.data ?? []
}

export async function createDatabase(
  projectId: string,
  data: { name: string; postgres_version: string }
) {
  return request<never>(`/projects/${projectId}/databases`, {
    method: "POST",
    body: data,
  })
}

export async function getDatabase(databaseId: string) {
  const response = await request<DatabaseInstance>(
    `/databases/${databaseId}`
  )
  return requireData(response, "The database could not be found.")
}

export async function stopDatabase(databaseId: string) {
  return request<never>(`/databases/${databaseId}/stop`, { method: "POST" })
}

export async function restartDatabase(databaseId: string) {
  return request<never>(`/databases/${databaseId}/restart`, {
    method: "POST",
  })
}

export async function deleteDatabase(databaseId: string) {
  return request<never>(`/databases/${databaseId}`, { method: "DELETE" })
}
