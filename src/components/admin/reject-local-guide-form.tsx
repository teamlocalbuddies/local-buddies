'use client'

import { useActionState } from 'react'

import { FieldError } from '@/components/admin/field-error'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { REJECTION_REASON_MAX_LENGTH, type RejectLocalGuideInput } from '@/lib/validations/admin'
import type { AdminFormState } from '@/server/actions/admin'

type RejectLocalGuideFormProps = {
  // rejectLocalGuideAction with the user id already bound.
  action: (
    prev: AdminFormState<RejectLocalGuideInput>,
    formData: FormData
  ) => Promise<AdminFormState<RejectLocalGuideInput>>
}

export function RejectLocalGuideForm({ action }: RejectLocalGuideFormProps) {
  const [state, formAction, pending] = useActionState(action, {})

  return (
    <form action={formAction} className="grid gap-2" noValidate>
      <Label htmlFor="reason">Reject with a reason (the user will see it)</Label>
      <Textarea id="reason" name="reason" rows={3} maxLength={REJECTION_REASON_MAX_LENGTH} />
      <FieldError errors={state.fieldErrors?.reason} />
      <Button
        type="submit"
        variant="destructive"
        className="justify-self-start"
        isLoading={pending}
      >
        Reject
      </Button>
    </form>
  )
}
