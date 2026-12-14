import { Link } from "react-router-dom"
import {
  ArrowRightIcon,
  CheckIcon,
  DatabaseIcon,
  LockKeyIcon,
  PulseIcon,
  StackIcon,
} from "@phosphor-icons/react"

import {
  CardCatalogArt,
  IndexCardArt,
  RegistrationMark,
  TapeReelArt,
  WhaleMark,
} from "@/components/halftone/illustrations"
import { PublicFooter } from "@/components/layout/public-footer"
import { PublicHeader } from "@/components/layout/public-header"
import { useDocumentTitle } from "@/hooks/use-document-title"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

const features = [
  {
    index: "01",
    icon: DatabaseIcon,
    title: "Provision on the platen",
    description:
      "Queue a Postgres instance and let the worker set the type. Images, containers, volumes, and ports are handled in order.",
  },
  {
    index: "02",
    icon: LockKeyIcon,
    title: "Each plate is separate",
    description:
      "Every database gets its own container and volume. Projects keep your imprints tidy without mixing the ink.",
  },
  {
    index: "03",
    icon: PulseIcon,
    title: "Stop, restart, retire",
    description:
      "Lifecycle actions are queued jobs with retries. Pause a study, restart a print run, or retire an old edition.",
  },
  {
    index: "04",
    icon: StackIcon,
    title: "A legible catalogue",
    description:
      "A compact press floor lists projects, versions, ports, and statuses. No dashboards hidden behind dashboards.",
  },
]

const steps = [
  {
    number: "01",
    label: "Set the type",
    title: "Name the project",
    body: "One imprint for a study, a publication, or a product. Names stay short and legible in the catalogue.",
  },
  {
    number: "02",
    label: "Lock the forme",
    title: "Choose a Postgres version",
    body: "Pick a major version from 13 to 18. Whaledb records the plate and queues the provisioning job.",
  },
  {
    number: "03",
    label: "Pull the proof",
    title: "Work from your connection",
    body: "When the status reads On press, the instance is live. Copy the host, port, database, and secret.",
  },
]

const editions = [
  {
    tag: "Edition A",
    name: "Reader",
    description:
      "A single imprint for a reading group, prototype, or personal archive.",
    items: ["1 project", "Up to 2 databases", "Postgres 13–18", "Queued lifecycle"],
    highlight: false,
  },
  {
    tag: "Edition B",
    name: "Studio",
    description:
      "The working edition for small teams shipping a magazine, catalogue, or record label.",
    items: [
      "Unlimited projects",
      "Up to 12 databases",
      "Restart and stop jobs",
      "Connection sheet",
    ],
    highlight: true,
  },
  {
    tag: "Edition C",
    name: "Archive",
    description:
      "Long-run storage for back issues, festival programmes, and collections.",
    items: [
      "Unlimited projects",
      "Up to 40 databases",
      "Retirement workflow",
      "Health checks",
    ],
    highlight: false,
  },
]

export function LandingPage() {
  useDocumentTitle("Postgres press")

  return (
    <div className="flex min-h-svh flex-col">
      <PublicHeader />

      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-border">
          <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 pt-14 pb-16 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-6 lg:pt-20 lg:pb-20">
            <div className="flex max-w-xl flex-col gap-6">
              <div className="flex items-center gap-2">
                <RegistrationMark className="size-4" />
                <span className="small-caps-label text-muted-foreground">
                  Postgres provisioning · Newsprint edition
                </span>
              </div>

              <h1 className="ink-register text-balance font-heading text-5xl leading-[0.95] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
                Databases,
                <br />
                set and printed.
              </h1>

              <p className="max-w-lg text-sm/relaxed text-muted-foreground sm:text-base/relaxed">
                Whaledb provisions isolated Postgres instances with the patience
                of an offset press. Choose a project, set a version, and pull a
                running database from the platen.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="press"
                  size="xl"
                  render={<Link to="/signup" />}
                  nativeButton={false}
                >
                  Start a project
                  <ArrowRightIcon data-icon="inline-end" />
                </Button>
                <Button
                  variant="outline"
                  size="xl"
                  render={<Link to="/docs" />}
                  nativeButton={false}
                >
                  Read the docs
                </Button>
              </div>

              <div className="mt-2 flex flex-wrap gap-x-8 gap-y-3 border-t border-border pt-5">
                <Stat value="13–18" label="Postgres majors" />
                <Stat value="3×" label="Job retries" />
                <Stat value="2 inks" label="Press blue + red" />
              </div>
            </div>

            <div className="relative flex items-center justify-center lg:pl-4">
              <div className="relative w-full max-w-[460px]">
                <RegistrationMark className="absolute -top-2 left-2 size-5" />
                <CardCatalogArt className="w-full" />
                <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
                  <span className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                    Plate 01 · The card catalogue
                  </span>
                  <span className="font-mono text-[10px] text-press-red">
                    OFFSET · 2026
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-border bg-card/50">
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4 py-4 sm:px-6">
            {[
              "Queue-backed provisioning",
              "One volume per plate",
              "REST API",
              "Bearer tokens",
              "Health checks",
            ].map((item, index) => (
              <div key={item} className="flex items-center gap-8">
                {index > 0 ? (
                  <span className="hidden size-1.5 rotate-45 bg-press-red sm:block" />
                ) : null}
                <span className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                  {item}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section
          id="press"
          className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-16 sm:px-6 lg:py-20"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex max-w-xl flex-col gap-2">
              <span className="small-caps-label text-press-red">The press room</span>
              <h2 className="text-balance font-heading text-3xl tracking-tight sm:text-4xl">
                Four moves, one clean impression.
              </h2>
              <p className="text-sm/relaxed text-muted-foreground">
                Whaledb keeps the machinery of a database platform legible:
                provision, isolate, operate, and catalogue.
              </p>
            </div>
            <div className="hidden items-center gap-2 sm:flex">
              <span className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                Fig. 1–4
              </span>
              <RegistrationMark className="size-5" />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {features.map((feature) => (
              <Card
                key={feature.index}
                className="press-edge-sm border border-border bg-card transition-transform hover:-translate-y-0.5"
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <span className="flex size-10 items-center justify-center bg-press-red text-newsprint">
                      <feature.icon className="size-5" />
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground">
                      {feature.index}
                    </span>
                  </div>
                  <CardTitle className="mt-3 font-heading text-xl tracking-tight">
                    {feature.title}
                  </CardTitle>
                  <CardDescription className="text-sm/relaxed">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>

        <Separator className="mx-auto max-w-6xl" />

        <section
          id="process"
          className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_0.8fr] lg:items-center lg:py-20"
        >
          <div className="flex flex-col gap-8">
            <div className="flex max-w-xl flex-col gap-2">
              <span className="small-caps-label text-press-red">Process</span>
              <h2 className="text-balance font-heading text-3xl tracking-tight sm:text-4xl">
                From blank paper to a running plate.
              </h2>
            </div>

            <div className="flex flex-col">
              {steps.map((step) => (
                <div
                  key={step.number}
                  className="grid gap-4 border-t border-border py-6 sm:grid-cols-[auto_1fr] sm:gap-8"
                >
                  <span className="font-heading text-4xl leading-none text-press-red/80">
                    {step.number}
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <span className="small-caps-label text-muted-foreground">
                      {step.label}
                    </span>
                    <h3 className="font-heading text-xl tracking-tight">
                      {step.title}
                    </h3>
                    <p className="max-w-md text-sm/relaxed text-muted-foreground">
                      {step.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="relative w-full max-w-[420px]">
              <RegistrationMark className="absolute top-0 right-2 size-5" />
              <TapeReelArt className="w-full" />
              <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
                <span className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                  Plate 02 · The tape deck
                </span>
                <span className="font-mono text-[10px] text-steel">STEEL · 01</span>
              </div>
            </div>
          </div>
        </section>

        <section id="editions" className="border-y border-border bg-card/40">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-16 sm:px-6 lg:py-20">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex max-w-xl flex-col gap-2">
                <span className="small-caps-label text-press-red">Editions</span>
                <h2 className="text-balance font-heading text-3xl tracking-tight sm:text-4xl">
                  Choose a print run.
                </h2>
                <p className="text-sm/relaxed text-muted-foreground">
                  Every edition uses the same two-ink press. The difference is
                  how many imprints you keep in rotation.
                </p>
              </div>
              <Button
                variant="outline"
                render={<Link to="/docs" />}
                nativeButton={false}
              >
                Compare the API
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            </div>

            <div className="grid gap-5 lg:grid-cols-3">
              {editions.map((edition) => (
                <Card
                  key={edition.name}
                  className={
                    edition.highlight
                      ? "border border-primary bg-primary text-primary-foreground press-edge-red"
                      : "border border-border bg-card press-edge-sm"
                  }
                >
                  <CardHeader>
                    <span
                      className={
                        edition.highlight
                          ? "font-mono text-[10px] tracking-[0.18em] text-press-red uppercase"
                          : "font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase"
                      }
                    >
                      {edition.tag}
                    </span>
                    <CardTitle className="font-heading text-3xl tracking-tight">
                      {edition.name}
                    </CardTitle>
                    <CardDescription
                      className={
                        edition.highlight
                          ? "text-sm/relaxed text-primary-foreground/75"
                          : "text-sm/relaxed"
                      }
                    >
                      {edition.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3">
                    <Separator
                      className={
                        edition.highlight
                          ? "bg-primary-foreground/20"
                          : undefined
                      }
                    />
                    <ul className="flex flex-col gap-2">
                      {edition.items.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-sm/relaxed"
                        >
                          <CheckIcon className="mt-0.5 size-4 shrink-0 text-press-red" />
                          <span
                            className={
                              edition.highlight
                                ? "text-primary-foreground/90"
                                : "text-muted-foreground"
                            }
                          >
                            {item}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <Button
                      className="mt-2 w-full"
                      variant={edition.highlight ? "press" : "outline"}
                      render={<Link to="/signup" />}
                      nativeButton={false}
                    >
                      Start this edition
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:py-20">
          <div className="relative flex items-center justify-center order-2 lg:order-1">
            <div className="relative w-full max-w-[380px]">
              <IndexCardArt className="w-full" />
              <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
                <span className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                  Plate 03 · The index card
                </span>
                <span className="font-mono text-[10px] text-press-red">2 INK</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-5 order-1 lg:order-2">
            <span className="small-caps-label text-press-red">From the catalogue</span>
            <h2 className="text-balance font-heading text-3xl tracking-tight sm:text-4xl">
              A small API with a compositor&apos;s grammar.
            </h2>
            <p className="max-w-lg text-sm/relaxed text-muted-foreground">
              Authenticate with a bearer token, create a project, then queue a
              database. Every response is a plain envelope:{" "}
              <span className="font-mono text-foreground">success</span>,{" "}
              <span className="font-mono text-foreground">message</span>, and{" "}
              <span className="font-mono text-foreground">data</span>.
            </p>
            <div className="border border-border bg-primary text-primary-foreground">
              <div className="flex items-center justify-between border-b border-primary-foreground/20 px-4 py-2">
                <span className="font-mono text-[10px] tracking-[0.16em] text-primary-foreground/60 uppercase">
                  Request
                </span>
                <span className="font-mono text-[10px] text-press-red">
                  POST
                </span>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-[11px] leading-relaxed text-primary-foreground/85">
                <code>{`POST /api/v1/projects/:project_id/databases
Authorization: Bearer <token>

{
  "name": "reader-archive",
  "postgres_version": "17"
}`}</code>
              </pre>
            </div>
            <div>
              <Button
                variant="link"
                className="px-0 text-press-red"
                render={<Link to="/docs" />}
                nativeButton={false}
              >
                Read the full reference
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            </div>
          </div>
        </section>

        <section id="start" className="border-t border-border">
          <div className="relative overflow-hidden bg-primary text-primary-foreground">
            <div
              aria-hidden="true"
              className="halftone-red pointer-events-none absolute inset-y-0 right-0 w-1/3 opacity-25"
            />
            <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:py-16">
              <div className="flex max-w-xl items-start gap-5">
                <WhaleMark className="hidden size-16 shrink-0 sm:block" />
                <div className="flex flex-col gap-3">
                  <span className="small-caps-label text-press-red">
                    The next edition
                  </span>
                  <h2 className="text-balance font-heading text-3xl tracking-tight sm:text-4xl">
                    Pull your first database today.
                  </h2>
                  <p className="text-sm/relaxed text-primary-foreground/75">
                    Create an account, start a project, and set a Postgres
                    instance. The press handles the rest.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="press"
                  size="xl"
                  render={<Link to="/signup" />}
                  nativeButton={false}
                >
                  Start a project
                  <ArrowRightIcon data-icon="inline-end" />
                </Button>
                <Button
                  variant="outline"
                  size="xl"
                  className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                  render={<Link to="/login" />}
                  nativeButton={false}
                >
                  Sign in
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

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="font-heading text-2xl leading-none tracking-tight">
        {value}
      </span>
      <span className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
        {label}
      </span>
    </div>
  )
}
