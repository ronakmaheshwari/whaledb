import * as React from "react"
import { Link } from "react-router-dom"
import { ArrowRightIcon, CheckCircleIcon } from "@phosphor-icons/react"

import { AuthLayout } from "@/components/layout/auth-layout"
import { ErrorAlert } from "@/components/press/error-alert"
import { useDocumentTitle } from "@/hooks/use-document-title"
import { forgotPassword } from "@/lib/api"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"

export function ForgotPasswordPage() {
  useDocumentTitle("Forgot password")
  const [email, setEmail] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [sent, setSent] = React.useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError(null)

    try {
      await forgotPassword(email)
      setSent(true)
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to generate a reset token."
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthLayout
      kicker="Press pass recovery"
      title="Request a reset token."
      description="Enter the email on your account. The press will write a short reset token to the register."
      illustration="tape"
      quote="A lost plate can always be reset."
      attribution="The press operator"
      footer={
        <p className="text-xs text-muted-foreground">
          Remembered it?{" "}
          <Link
            to="/login"
            className="font-medium text-foreground underline underline-offset-4"
          >
            Return to sign in
          </Link>
        </p>
      }
    >
      {sent ? (
        <div className="flex flex-col gap-5">
          <Alert className="border-border bg-card">
            <CheckCircleIcon className="text-steel" />
            <AlertTitle>Reset token generated</AlertTitle>
            <AlertDescription>
              A token was written for {email}. In this local edition the token
              is stored on the server — enter it together with a new password on
              the reset page.
            </AlertDescription>
          </Alert>
          <Button
            variant="press"
            size="lg"
            className="w-full"
            render={<Link to="/reset-password" />}
            nativeButton={false}
          >
            Enter the token
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </div>
      ) : (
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
              <FieldDescription>
                The token is six characters and expires when it is used.
              </FieldDescription>
            </Field>
          </FieldGroup>

          {error ? <ErrorAlert message={error} /> : null}

          <Button
            type="submit"
            variant="press"
            size="lg"
            className="w-full"
            disabled={pending}
          >
            {pending ? <Spinner data-icon="inline-start" /> : null}
            Generate reset token
            <ArrowRightIcon data-icon="inline-end" />
          </Button>

          <Button
            variant="ghost"
            render={<Link to="/reset-password" />}
            nativeButton={false}
          >
            I already have a token
          </Button>
        </form>
      )}
    </AuthLayout>
  )
}
