'use client'

import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { FormField } from '@/components/auth/form-field'
import { resetPasswordAction, type AuthFormState } from '@/server/actions/auth'

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(
    resetPasswordAction,
    {}
  )

  return (
    <form action={formAction} className="grid gap-4" noValidate>
      {/* The token from the email link proves the user owns the account. */}
      <input type="hidden" name="token" value={token} />
      <FormField
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        errors={state.fieldErrors?.password}
        required
      />
      <FormField
        label="Confirm new password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        errors={state.fieldErrors?.confirmPassword}
        required
      />
      {state.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? 'Saving…' : 'Save new password'}
      </Button>
    </form>
  )
}
