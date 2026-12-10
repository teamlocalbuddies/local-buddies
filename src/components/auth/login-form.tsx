'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { Mail } from 'lucide-react'

import { FormField } from '@/components/form/form-field'
import { PasswordField } from '@/components/form/password-field'
import { FlowActions, FlowBody } from '@/components/layout/flow-screen'
import { Button } from '@/components/ui/button'
import { loginAction, type AuthFormState } from '@/server/actions/auth'

type LoginFormProps = {
  passwordReset: boolean
}

export function LoginForm({ passwordReset }: LoginFormProps) {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(loginAction, {})

  return (
    <form action={formAction} className="flex flex-1 flex-col" noValidate>
      <FlowBody heading="Welcome back">
        {passwordReset ? (
          <p role="status" className="rounded-md bg-muted px-3 py-2 text-sm">
            Your password was updated. Log in with your new password.
          </p>
        ) : null}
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
        <PasswordField
          label="Password"
          name="password"
          placeholder="Your password"
          autoComplete="current-password"
          errors={state.fieldErrors?.password}
          required
        />
        <Link
          href="/forgot-password"
          className="self-end text-sm font-semibold text-primary hover:underline"
        >
          Forgot password?
        </Link>
        {state.error ? (
          <p role="alert" className="text-sm text-destructive">
            {state.error}
          </p>
        ) : null}
      </FlowBody>
      <FlowActions>
        <Button type="submit" variant="cta" size="xl" isLoading={pending}>
          Log in
        </Button>
        <p className="text-center text-sm text-secondary-text">
          New to Local Buddies?{' '}
          <Link href="/signup" className="font-semibold text-primary hover:underline">
            Sign up
          </Link>
        </p>
      </FlowActions>
    </form>
  )
}
