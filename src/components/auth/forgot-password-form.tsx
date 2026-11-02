'use client'

import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { FormField } from '@/components/auth/form-field'
import { requestPasswordResetAction, type AuthFormState } from '@/server/actions/auth'

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(
    requestPasswordResetAction,
    {}
  )

  return (
    <form action={formAction} className="grid gap-4" noValidate>
      <FormField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={state.values?.email}
        errors={state.fieldErrors?.email}
        required
      />
      {state.message ? (
        <p role="status" className="text-sm text-muted-foreground">
          {state.message}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? 'Sending…' : 'Send reset link'}
      </Button>
    </form>
  )
}
