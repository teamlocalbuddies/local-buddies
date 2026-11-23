'use client'

import { useActionState, useState } from 'react'

import { FormField } from '@/components/form/form-field'
import { Button } from '@/components/ui/button'
import type { MakeAdminInput } from '@/lib/validations/admin'
import { makeAdminByEmailAction } from '@/server/actions/admin'
import type { AdminFormState } from '@/server/actions/admin'

export function MakeAdminForm() {
  const [email, setEmail] = useState('')
  const [state, formAction, pending] = useActionState<AdminFormState<MakeAdminInput>, FormData>(
    makeAdminByEmailAction,
    {}
  )

  return (
    <form action={formAction} className="flex flex-wrap items-start gap-3" noValidate>
      <div className="min-w-60 flex-1">
        <FormField
          label="User's email address"
          name="email"
          type="email"
          autoComplete="off"
          placeholder="name@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          errors={state.fieldErrors?.email}
          disabled={pending}
          required
          className="h-12"
        />
      </div>
      <Button
        type="submit"
        isLoading={pending}
        className="mt-6.5 h-12 rounded-xl px-5 text-base font-bold"
      >
        Make admin
      </Button>
      {state.error ? (
        <p role="alert" className="w-full text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
    </form>
  )
}
