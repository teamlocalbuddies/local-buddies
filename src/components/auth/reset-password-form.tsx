'use client'

import { useActionState } from 'react'
import { Lock } from 'lucide-react'

import { FormField } from '@/components/form/form-field'
import { FlowActions, FlowBody } from '@/components/layout/flow-screen'
import { Button } from '@/components/ui/button'
import { resetPasswordAction, type AuthFormState } from '@/server/actions/auth'

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(
    resetPasswordAction,
    {}
  )

  return (
    <form action={formAction} className="flex flex-1 flex-col" noValidate>
      {/* The token from the email link proves the user owns the account. */}
      <input type="hidden" name="token" value={token} />
      <FlowBody heading="Choose a new password">
        <p className="text-base text-secondary-text">
          You&apos;ll be logged out on all devices after saving it.
        </p>
        <FormField
          label="New password"
          name="password"
          type="password"
          icon={Lock}
          placeholder="At least 8 characters"
          autoComplete="new-password"
          errors={state.fieldErrors?.password}
          required
        />
        <FormField
          label="Confirm new password"
          name="confirmPassword"
          type="password"
          icon={Lock}
          placeholder="Type it again"
          autoComplete="new-password"
          errors={state.fieldErrors?.confirmPassword}
          required
        />
        {state.error ? (
          <p role="alert" className="text-sm text-destructive">
            {state.error}
          </p>
        ) : null}
      </FlowBody>
      <FlowActions>
        <Button type="submit" variant="cta" size="xl" isLoading={pending}>
          Save new password
        </Button>
      </FlowActions>
    </form>
  )
}
