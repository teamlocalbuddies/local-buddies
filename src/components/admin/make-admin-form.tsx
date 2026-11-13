'use client'

import { useActionState } from 'react'

import { FieldError } from '@/components/admin/field-error'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { MakeAdminInput } from '@/lib/validations/admin'
import { makeAdminByEmailAction } from '@/server/actions/admin'
import type { AdminFormState } from '@/server/actions/admin'

export function MakeAdminForm() {
  const [state, formAction, pending] = useActionState<AdminFormState<MakeAdminInput>, FormData>(
    makeAdminByEmailAction,
    {}
  )

  return (
    <form action={formAction} className="grid gap-2" noValidate>
      <Label htmlFor="email">Make a user an admin</Label>
      <div className="flex gap-2">
        <Input id="email" name="email" type="email" placeholder="name@example.com" />
        <Button type="submit" isLoading={pending}>
          Make admin
        </Button>
      </div>
      <FieldError errors={state.fieldErrors?.email} />
    </form>
  )
}
