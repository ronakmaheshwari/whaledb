import * as React from "react"
import { Link, useLocation } from "react-router-dom"
import { ArrowRightIcon, BookOpenIcon } from "@phosphor-icons/react"

import {
  IndexCardArt,
  RegistrationMark,
} from "@/components/halftone/illustrations"
import { PublicFooter } from "@/components/layout/public-footer"
import { PublicHeader } from "@/components/layout/public-header"
import { CopyButton } from "@/components/press/copy-button"
import { useDocumentTitle } from "@/hooks/use-document-title"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const API_BASE = "/api/v1"

type Method = "GET" | "POST" | "DELETE"

const methodTone: Record<Method, string> = {
  GET: "border-steel/60 text-steel",
  POST: "border-primary text-primary",
  DELETE: "border-press-red/60 text-press-red",
}

function MethodBadge({ method }: { method: Method }) {
  return (
    <Badge
      variant="outline"
      className={`font-mono text-[10px] tracking-[0.14em] ${methodTone[method]}`}
    >
      {method}
    </Badge>
  )
}

function Endpoint({
  method,
  path,
  summary,
  request,
  response,
}: {
  method: Method
  path: string
  summary: string
  request?: string
  response?: string
}) {
  return (
    <div className="border border-border bg-card">
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2.5">
        <MethodBadge method={method} />
        <code className="font-mono text-[11px] break-all">{path}</code>
        <CopyButton value={`${method} ${API_BASE}${path}`} label="endpoint" />
      </div>
      <div className="flex flex-col gap-3 p-3">
        <p className="text-xs/relaxed text-muted-foreground">{summary}</p>
        {request ? <CodeBlock label="Request body" code={request} /> : null}
        {response ? <CodeBlock label="Response" code={response} /> : null}
      </div>
    </div>
  )
}

function CodeBlock({ label, code }: { label: string; code: string }) {
  return (
    <div className="border border-border bg-primary text-primary-foreground">
      <div className="flex items-center justify-between border-b border-primary-foreground/20 px-3 py-1.5">
        <span className="font-mono text-[9px] tracking-[0.16em] text-primary-foreground/60 uppercase">
          {label}
        </span>
        <CopyButton
          value={code}
          label={label}
          className="text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
        />
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-[10.5px] leading-relaxed text-primary-foreground/85">
        <code>{code}</code>
      </pre>
    </div>
  )
}

export function DocsPage() {
  useDocumentTitle("Documentation")
  const location = useLocation()
  const [tab, setTab] = React.useState(() => {
    const hash = location.hash.slice(1)
    return hash === "projects" || hash === "databases" || hash === "auth"
      ? hash
      : "auth"
  })

  return (
    <div className="flex min-h-svh flex-col">
      <PublicHeader />

      <main className="flex-1">
        <section className="border-b border-border">
          <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:py-16">
            <div className="flex flex-col gap-5">
              <div className="flex items-center gap-2">
                <RegistrationMark className="size-4" />
                <span className="small-caps-label text-press-red">
                  Documentation · API v1
                </span>
              </div>
              <h1 className="text-balance font-heading text-4xl leading-[1.02] tracking-tight sm:text-5xl">
                The compositor&apos;s manual.
              </h1>
              <p className="max-w-xl text-sm/relaxed text-muted-foreground sm:text-base/relaxed">
                Whaledb speaks a small REST dialect. Authenticate, file projects,
                and queue Postgres plates. Every response uses the same envelope.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 border border-border bg-card px-3 py-2">
                  <span className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                    Base URL
                  </span>
                  <code className="font-mono text-xs">{API_BASE}</code>
                  <CopyButton value={API_BASE} label="base URL" />
                </div>
                <Button
                  variant="outline"
                  render={<Link to="/signup" />}
                  nativeButton={false}
                >
                  Get a token
                  <ArrowRightIcon data-icon="inline-end" />
                </Button>
              </div>
            </div>

            <div className="relative flex items-center justify-center">
              <div className="relative w-full max-w-sm">
                <RegistrationMark className="absolute top-0 right-0 size-5" />
                <IndexCardArt className="w-full" />
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[200px_1fr] lg:py-14">
          <aside className="hidden flex-col gap-4 lg:sticky lg:top-24 lg:flex lg:self-start">
            <div className="flex items-center gap-2">
              <BookOpenIcon className="size-4 text-press-red" />
              <span className="small-caps-label text-muted-foreground">
                On this page
              </span>
            </div>
            <nav className="flex flex-col border-t border-border" aria-label="Docs">
              {[
                { id: "auth", label: "Authentication" },
                { id: "projects", label: "Projects" },
                { id: "databases", label: "Databases" },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`border-b border-border py-2.5 text-left text-sm transition-colors hover:text-press-red ${
                    tab === item.id ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <a
                href="#openapi"
                className="border-b border-border py-2.5 text-sm text-muted-foreground transition-colors hover:text-press-red"
              >
                OpenAPI reference
              </a>
            </nav>
            <div className="border border-border bg-card p-3">
              <p className="text-xs/relaxed text-muted-foreground">
                All authenticated requests use a bearer token:
              </p>
              <code className="mt-2 block font-mono text-[11px]">
                Authorization: Bearer &lt;token&gt;
              </code>
            </div>
          </aside>

          <div className="flex min-w-0 flex-col gap-6">
            <Tabs value={tab} onValueChange={setTab}>
              <TabsList variant="line" className="w-full justify-start">
                <TabsTrigger value="auth">Auth</TabsTrigger>
                <TabsTrigger value="projects">Projects</TabsTrigger>
                <TabsTrigger value="databases">Databases</TabsTrigger>
              </TabsList>

              <TabsContent value="auth" id="auth" className="mt-5">
                <div className="flex flex-col gap-4">
                  <SectionIntro
                    title="Authentication"
                    body="Create an account or log in to receive a bearer token. Tokens expire after thirty minutes by default."
                  />
                  <Endpoint
                    method="POST"
                    path="/user/signup"
                    summary="Create an account and receive an access token."
                    request={`{
  "email": "compositor@studio.press",
  "password": "inkandpaper"
}`}
                    response={`{
  "success": true,
  "message": "The given user was successfully created",
  "data": {
    "access_token": "<jwt>",
    "token_type": "bearer"
  }
}`}
                  />
                  <Endpoint
                    method="POST"
                    path="/user/login"
                    summary="Exchange an email and password for a bearer token."
                    request={`{
  "email": "compositor@studio.press",
  "password": "inkandpaper"
}`}
                  />
                  <Endpoint
                    method="GET"
                    path="/user/"
                    summary="Read the account attached to the bearer token."
                  />
                  <Endpoint
                    method="POST"
                    path="/user/forget-password"
                    summary="Generate a six-character reset token for an account."
                    request={`{ "email": "compositor@studio.press" }`}
                  />
                  <Endpoint
                    method="POST"
                    path="/user/reset-password"
                    summary="Replace the password using a reset token."
                    request={`{
  "token": "A1B2C3",
  "new_password": "aNewEdition"
}`}
                  />
                </div>
              </TabsContent>

              <TabsContent value="projects" id="projects" className="mt-5">
                <div className="flex flex-col gap-4">
                  <SectionIntro
                    title="Projects"
                    body="A project is an imprint. It groups database plates and belongs to exactly one account."
                  />
                  <Endpoint
                    method="GET"
                    path="/project/"
                    summary="List every project owned by the current account."
                    response={`{
  "success": true,
  "message": "Projects fetched successfully",
  "data": [
    {
      "id": "<uuid>",
      "name": "Field Notes",
      "user_id": "<uuid>"
    }
  ]
}`}
                  />
                  <Endpoint
                    method="POST"
                    path="/project/add"
                    summary="Create a project. Names must be three to sixty-four characters."
                    request={`{ "name": "Field Notes" }`}
                  />
                  <Endpoint
                    method="GET"
                    path="/project/{project_id}"
                    summary="Read a single project owned by the current account."
                  />
                  <Endpoint
                    method="DELETE"
                    path="/project/{project_id}"
                    summary="Soft-delete a project. Its objects remain in the database, marked as deleted."
                  />
                </div>
              </TabsContent>

              <TabsContent value="databases" id="databases" className="mt-5">
                <div className="flex flex-col gap-4">
                  <SectionIntro
                    title="Databases"
                    body="Plates are Postgres instances. Creation, stop, restart, and delete are queued jobs with three attempts."
                  />
                  <Endpoint
                    method="GET"
                    path="/projects/{project_id}/databases"
                    summary="List the plates filed under a project."
                    response={`{
  "success": true,
  "data": [
    { "id": "<uuid>", "name": "reader-archive" }
  ]
}`}
                  />
                  <Endpoint
                    method="POST"
                    path="/projects/{project_id}/databases"
                    summary="Queue a new Postgres plate."
                    request={`{
  "name": "reader-archive",
  "postgres_version": "17"
}`}
                  />
                  <Endpoint
                    method="GET"
                    path="/databases/{database_id}"
                    summary="Read the connection record for one plate."
                  />
                  <Endpoint
                    method="POST"
                    path="/databases/{database_id}/stop"
                    summary="Queue a stop. Only an active plate can be stopped."
                  />
                  <Endpoint
                    method="POST"
                    path="/databases/{database_id}/restart"
                    summary="Queue a restart. Provisioning and retired plates are rejected."
                  />
                  <Endpoint
                    method="DELETE"
                    path="/databases/{database_id}"
                    summary="Queue a retirement. The container and volume are removed."
                  />
                </div>
              </TabsContent>
            </Tabs>

            <Separator />

            <div id="openapi" className="flex flex-col gap-3 border border-border bg-card p-5">
              <span className="small-caps-label text-press-red">OpenAPI</span>
              <h2 className="font-heading text-2xl tracking-tight">
                Machine-readable reference
              </h2>
              <p className="max-w-xl text-xs/relaxed text-muted-foreground">
                The backend exposes FastAPI&apos;s generated schema at{" "}
                <code className="font-mono text-foreground">/docs</code> and{" "}
                <code className="font-mono text-foreground">/openapi.json</code>.
                During local development that is{" "}
                <code className="font-mono text-foreground">
                  http://127.0.0.1:8000/docs
                </code>
                .
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  render={
                    <a
                      href="http://127.0.0.1:8000/docs"
                      target="_blank"
                      rel="noreferrer"
                    />
                  }
                  nativeButton={false}
                >
                  Open Swagger UI
                </Button>
                <Button
                  variant="ghost"
                  render={
                    <a
                      href="http://127.0.0.1:8000/openapi.json"
                      target="_blank"
                      rel="noreferrer"
                    />
                  }
                  nativeButton={false}
                >
                  openapi.json
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  )
}

function SectionIntro({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="font-heading text-2xl tracking-tight">{title}</h2>
      <p className="max-w-2xl text-xs/relaxed text-muted-foreground">{body}</p>
    </div>
  )
}
