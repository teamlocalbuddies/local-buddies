'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { Mail } from 'lucide-react'

import { FormField } from '@/components/form/form-field'
import { FlowActions, FlowBody } from '@/components/layout/flow-screen'
import { Button } from '@/components/ui/button'
import { requestPasswordResetAction, type AuthFormState } from '@/server/actions/auth'

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(
    requestPasswordResetAction,
    {}
  )

  return (
    <form action={formAction} className="flex flex-1 flex-col" noValidate>
      <FlowBody heading="Forgot your password?">
        <p className="text-base text-secondary-text">
          Enter your email and we&apos;ll send you a link to choose a new one.
        </p>
        <FormField
          label="Email"
          name="email"
          type="email"
          icon={Mail}
          placeholder="name@example.com"
          autoComplete="email"
          defaultValue={state.values?.email}
          errors={state.fieldErrors?.email}
          required
        />
        {state.message ? (
          <p role="status" className="rounded-md bg-muted px-3 py-2 text-sm">
            {state.message}
          </p>
        ) : null}
      </FlowBody>
      <FlowActions>
        <Button type="submit" variant="cta" size="xl" isLoading={pending}>
          Send reset link
        </Button>
        <p className="text-center text-sm text-secondary-text">
          Remembered it?{' '}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Log in
          </Link>
        </p>
      </FlowActions>
    </form>
  )
}
