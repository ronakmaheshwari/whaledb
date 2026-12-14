import * as React from "react"
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom"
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

export function LoginPage() {
  useDocumentTitle("Sign in")
  const { signIn, isAuthenticated, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState(false)

  const from =
    (location.state as { from?: string } | null)?.from ?? "/app"

  if (!loading && isAuthenticated) {
    return <Navigate to="/app" replace />
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError(null)

    try {
      await signIn(email, password)
      navigate(from, { replace: true })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to sign in.")
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthLayout
      kicker="Press pass"
      title="Sign in to the press floor."
      description="Use the email and password attached to your Whaledb account."
      illustration="catalog"
      quote="Every clean pull begins with a registered plate."
      attribution="Compositor's note"
      footer={
        <p className="text-xs text-muted-foreground">
          New to Whaledb?{" "}
          <Link
            to="/signup"
            className="font-medium text-foreground underline underline-offset-4"
          >
            Create an account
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
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
          />
        </FieldGroup>

        <div className="flex items-center justify-between">
          <Link
            to="/forgot-password"
            className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase underline-offset-4 hover:text-foreground hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        {error ? <ErrorAlert message={error} /> : null}

        <Button
          type="submit"
          variant="press"
          size="lg"
          className="w-full"
          disabled={pending}
        >
          {pending ? <Spinner data-icon="inline-start" /> : null}
          Sign in
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </form>
    </AuthLayout>
  )
}
