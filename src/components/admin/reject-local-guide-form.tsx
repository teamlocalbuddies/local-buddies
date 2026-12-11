'use client'

import { useActionState, useRef, useState } from 'react'

import { AdminConfirmDialog } from '@/components/admin/admin-confirm-dialog'
import { FieldError } from '@/components/admin/field-error'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { ID_REJECTION_REASONS } from '@/lib/constants/id-review'
import { REJECTION_REASON_MAX_LENGTH, type RejectLocalGuideInput } from '@/lib/validations/admin'
import type { AdminFormState } from '@/server/actions/admin'

type RejectLocalGuideFormProps = {
  name: string
  // rejectLocalGuideAction with the user id already bound.
  action: (
    prev: AdminFormState<RejectLocalGuideInput>,
    formData: FormData
  ) => Promise<AdminFormState<RejectLocalGuideInput>>
}

export function RejectLocalGuideForm({ action, name }: RejectLocalGuideFormProps) {
  const [open, setOpen] = useState(false)
  const [choice, setChoice] = useState('')
  const [otherReason, setOtherReason] = useState('')
  const [validationError, setValidationError] = useState<string>()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const reason = choice === 'other' ? otherReason.trim() : choice
  const [state, formAction, pending] = useActionState<
    AdminFormState<RejectLocalGuideInput>,
    FormData
  >(async (previous, formData) => {
    try {
      const result = await action(previous, formData)
      if (result.saved) setOpen(false)
      return result
    } catch {
      return { error: 'The application could not be rejected. Please try again.' }
    }
  }, {})
  const errors = validationError ? [validationError] : state.fieldErrors?.reason

  return (
    <>
      {/* Stacked: it sits in the right ("Reject") half of the Decision section. */}
      <div className="grid gap-3">
        <div className="grid gap-2">
          <Label htmlFor="rejection-reason" className="text-sm font-semibold">
            Reason (the user will see it)
          </Label>
          <Select
            value={choice || undefined}
            onValueChange={(value) => {
              setChoice(value)
              setValidationError(undefined)
            }}
            disabled={pending}
          >
            <SelectTrigger
              id="rejection-reason"
              aria-invalid={errors?.length ? true : undefined}
              aria-describedby={errors?.length ? 'rejection-reason-error' : undefined}
              className="w-full rounded-xl border-input bg-card px-4 text-base data-[size=default]:h-12"
            >
              <SelectValue placeholder="Choose a reason" />
            </SelectTrigger>
            <SelectContent>
              {ID_REJECTION_REASONS.map((option) => (
                <SelectItem key={option} value={option} className="text-base">
                  {option}
                </SelectItem>
              ))}
              <SelectItem value="other" className="text-base">
                Other reason
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        {choice === 'other' ? (
          <div className="grid gap-2">
            <Label htmlFor="other-rejection-reason">Tell the user why</Label>
            <Textarea
              id="other-rejection-reason"
              value={otherReason}
              onChange={(event) => {
                setOtherReason(event.target.value)
                setValidationError(undefined)
              }}
              maxLength={REJECTION_REASON_MAX_LENGTH}
              rows={3}
              aria-describedby={errors?.length ? 'rejection-reason-error' : undefined}
              aria-invalid={errors?.length ? true : undefined}
              className="rounded-xl"
            />
          </div>
        ) : null}
        {errors?.length ? (
          <div id="rejection-reason-error">
            <FieldError errors={errors} />
          </div>
        ) : null}
        <Button
          ref={triggerRef}
          type="button"
          variant="destructive"
          className="h-11 w-full rounded-xl text-base font-bold"
          disabled={pending}
          onClick={() => {
            if (!reason) {
              setValidationError('Choose a reason or enter your own.')
              return
            }
            setValidationError(undefined)
            setOpen(true)
          }}
        >
          Reject
        </Button>
      </div>
      <AdminConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={`Reject ${name}'s ID?`}
        description={
          <>
            Reason: {reason}
            <br />
            {name} will get an email with the reason and can submit their details again.
          </>
        }
        confirmLabel="Reject"
        variant="destructive"
        action={formAction}
        pending={pending}
        error={state.error ?? state.fieldErrors?.reason?.[0]}
        triggerRef={triggerRef}
      >
        <input type="hidden" name="reason" value={reason} />
      </AdminConfirmDialog>
    </>
  )
}
