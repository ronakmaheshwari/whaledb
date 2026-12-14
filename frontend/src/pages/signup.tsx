import * as React from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import { ArrowRightIcon } from "@phosphor-icons/react"

import { AuthLayout } from "@/components/layout/auth-layout"
import { ErrorAlert } from "@/components/press/error-alert"
import { PasswordField } from "@/components/press/password-field"
import { useDocumentTitle } from "@/hooks/use-document-title"
import { useAuth } from "@/context/auth-context"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"

export function SignupPage() {
  useDocumentTitle("Create an account")
  const { signUp, isAuthenticated, loading } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [confirm, setConfirm] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState(false)

  const passwordInvalid = password.length > 0 && password.length < 5
  const mismatch = confirm.length > 0 && confirm !== password
  const valid =
    email.includes("@") &&
    password.length >= 5 &&
    password.length <= 32 &&
    confirm === password

  if (!loading && isAuthenticated) {
    return <Navigate to="/app" replace />
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!valid) return

    setPending(true)
    setError(null)

    try {
      await signUp(email, password)
      navigate("/app", { replace: true })
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to create account."
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthLayout
      kicker="New imprint"
      title="Open an account at the press."
      description="Create a login, start a project, and set your first Postgres plate."
      illustration="index"
      quote="A good catalogue begins with a single card."
      attribution="The archivist"
      footer={
        <p className="text-xs text-muted-foreground">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-foreground underline underline-offset-4"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="compositor@studio.press"
              autoComplete="email"
              required
            />
          </Field>

          <PasswordField
            id="password"
            label="Password"
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            description="Five to thirty-two characters."
            error={
              passwordInvalid ? "Use at least five characters." : undefined
            }
            invalid={passwordInvalid}
          />

          <PasswordField
            id="confirm-password"
            label="Confirm password"
            value={confirm}
            onChange={setConfirm}
            autoComplete="new-password"
            error={mismatch ? "The two passwords do not match." : undefined}
            invalid={mismatch}
          />
        </FieldGroup>

        {error ? <ErrorAlert message={error} /> : null}

        <Button
          type="submit"
          variant="press"
          size="lg"
          className="w-full"
          disabled={pending || !valid}
        >
          {pending ? <Spinner data-icon="inline-start" /> : null}
          Create account
          <ArrowRightIcon data-icon="inline-end" />
        </Button>

        <p className="text-[11px]/relaxed text-muted-foreground">
          By opening an account you agree to keep your press pass private and
          your database secrets legible.
        </p>
      </form>
    </AuthLayout>
  )
}
