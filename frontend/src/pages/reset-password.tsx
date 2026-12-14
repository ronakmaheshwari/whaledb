import * as React from "react"
import { Link, useSearchParams } from "react-router-dom"
import { ArrowRightIcon, CheckCircleIcon } from "@phosphor-icons/react"

import { AuthLayout } from "@/components/layout/auth-layout"
import { ErrorAlert } from "@/components/press/error-alert"
import { PasswordField } from "@/components/press/password-field"
import { useDocumentTitle } from "@/hooks/use-document-title"
import { resetPassword } from "@/lib/api"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"

export function ResetPasswordPage() {
  useDocumentTitle("Reset password")
  const [params] = useSearchParams()
  const [token, setToken] = React.useState(params.get("token") ?? "")
  const [password, setPassword] = React.useState("")
  const [confirm, setConfirm] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [done, setDone] = React.useState(false)

  const mismatch = confirm.length > 0 && confirm !== password
  const passwordInvalid = password.length > 0 && password.length < 5
  const valid =
    token.trim().length > 0 &&
    password.length >= 5 &&
    password.length <= 32 &&
    confirm === password

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!valid) return

    setPending(true)
    setError(null)

    try {
      await resetPassword(token.trim(), password)
      setDone(true)
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to reset password."
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthLayout
      kicker="Set a new password"
      title="Replace the plate."
      description="Enter the six-character token and choose a new password for your account."
      illustration="catalog"
      quote="Ink dries. Passwords should not."
      attribution="Workshop proverb"
      footer={
        <p className="text-xs text-muted-foreground">
          Need a fresh token?{" "}
          <Link
            to="/forgot-password"
            className="font-medium text-foreground underline underline-offset-4"
          >
            Request another
          </Link>
        </p>
      }
    >
      {done ? (
        <div className="flex flex-col gap-5">
          <Alert className="border-border bg-card">
            <CheckCircleIcon className="text-steel" />
            <AlertTitle>Password reset</AlertTitle>
            <AlertDescription>
              Your press pass has been updated. Sign in with the new password.
            </AlertDescription>
          </Alert>
          <Button
            variant="press"
            size="lg"
            className="w-full"
            render={<Link to="/login" />}
            nativeButton={false}
          >
            Return to sign in
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="token">Reset token</FieldLabel>
              <Input
                id="token"
                value={token}
                onChange={(event) => setToken(event.target.value)}
                placeholder="A1B2C3"
                autoComplete="one-time-code"
                className="font-mono tracking-[0.2em] uppercase"
                required
              />
            </Field>

            <PasswordField
              id="password"
              label="New password"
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
              label="Confirm new password"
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
            Set new password
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </form>
      )}
    </AuthLayout>
  )
}
