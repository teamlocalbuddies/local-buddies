'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { Mail } from 'lucide-react'

import { AuthBody, AuthFooter } from '@/components/auth/auth-screen'
import { FormField } from '@/components/form/form-field'
import { Button } from '@/components/ui/button'
import { resendVerificationAction, type AuthFormState } from '@/server/actions/auth'

type ResendVerificationFormProps = {
  email?: string
  children: React.ReactNode
}

export function ResendVerificationForm({ email, children }: ResendVerificationFormProps) {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(
    resendVerificationAction,
    {}
  )

  return (
    <form action={formAction} className="flex flex-1 flex-col" noValidate>
      <AuthBody className="items-center gap-3.5 pt-12 text-center">
        {children}
        {email ? (
          <input type="hidden" name="email" value={email} />
        ) : (
          <div className="w-full text-left">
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
          </div>
        )}
        {state.message ? (
          <p role="status" className="rounded-md bg-muted px-3 py-2 text-sm">
            {state.message}
          </p>
        ) : null}
      </AuthBody>
      <AuthFooter>
        <Button
          type="submit"
          variant="outline"
          size="xl"
          className="border-[1.5px] border-primary bg-card text-primary hover:text-primary"
          isLoading={pending}
        >
          {email ? 'Resend link' : 'Send link'}
        </Button>
        {email ? null : (
          <p className="text-center text-sm text-secondary-text">
            Already verified?{' '}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Log in
            </Link>
          </p>
        )}
      </AuthFooter>
    </form>
  )
}
