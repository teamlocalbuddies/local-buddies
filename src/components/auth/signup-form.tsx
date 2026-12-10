'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { Mail, User } from 'lucide-react'

import { CheckboxField } from '@/components/form/checkbox-field'
import { FormField } from '@/components/form/form-field'
import { PasswordField } from '@/components/form/password-field'
import { FlowActions, FlowBody } from '@/components/layout/flow-screen'
import { Button } from '@/components/ui/button'
import { DISPLAY_NAME_MAX_LENGTH } from '@/lib/validations/profile'
import { signUpAction, type AuthFormState } from '@/server/actions/auth'

export function SignUpForm() {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(signUpAction, {})

  return (
    <form action={formAction} className="flex flex-1 flex-col" noValidate>
      <FlowBody heading="Join Local Buddies">
        <FormField
          label="Name"
          name="name"
          icon={User}
          placeholder="Your name"
          autoComplete="name"
          maxLength={DISPLAY_NAME_MAX_LENGTH}
          defaultValue={state.values?.name}
          errors={state.fieldErrors?.name}
          required
        />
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
          placeholder="At least 8 characters"
          autoComplete="new-password"
          errors={state.fieldErrors?.password}
          required
        />
        <CheckboxField
          name="ageConfirmed"
          label="I'm 18 or older"
          defaultChecked={state.values?.ageConfirmed}
          errors={state.fieldErrors?.ageConfirmed}
          required
        />
        <CheckboxField
          name="termsAccepted"
          label={
            <>
              I agree to the{' '}
              <Link
                href="/terms"
                target="_blank"
                className="font-semibold text-primary hover:underline"
              >
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link
                href="/privacy"
                target="_blank"
                className="font-semibold text-primary hover:underline"
              >
                Privacy Policy
              </Link>
            </>
          }
          defaultChecked={state.values?.termsAccepted}
          errors={state.fieldErrors?.termsAccepted}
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
          Create account
        </Button>
        <p className="text-center text-sm text-secondary-text">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Log in
          </Link>
        </p>
      </FlowActions>
    </form>
  )
}
