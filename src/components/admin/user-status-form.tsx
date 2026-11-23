'use client'

import { useActionState, useRef, useState } from 'react'

import { AdminConfirmDialog } from '@/components/admin/admin-confirm-dialog'
import { Button } from '@/components/ui/button'
import type { UserStatus } from '@/generated/prisma/client'
import { USER_STATUS_LABELS } from '@/lib/constants/user-statuses'

type UserStatusFormProps = {
  action: (formData: FormData) => Promise<void>
  status: UserStatus
  isCurrentUser: boolean
  name: string
}

type StatusFormState = { savedStatus?: UserStatus; error?: string }

export function UserStatusForm({ action, status, isCurrentUser, name }: UserStatusFormProps) {
  const [selectedStatus, setSelectedStatus] = useState(status)
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [state, formAction, pending] = useActionState<StatusFormState, FormData>(
    async (_previous, formData) => {
      try {
        await action(formData)
        setOpen(false)
        return { savedStatus: selectedStatus }
      } catch {
        return { error: 'The account status could not be saved. Please try again.' }
      }
    },
    {}
  )

  return (
    <>
      <form
        action={formAction}
        className="grid gap-3.5"
        onSubmit={(event) => {
          if (selectedStatus === 'SUSPENDED') {
            event.preventDefault()
            setOpen(true)
          }
        }}
      >
        <fieldset disabled={isCurrentUser || pending} className="grid gap-3.5">
          <legend className="mb-3.5 text-lg font-semibold">Account status</legend>
          {(
            [
              { value: 'ACTIVE', description: 'Can use the app with their current permissions.' },
              {
                value: 'SUSPENDED',
                description: 'Cannot use the app while the account is suspended.'
              }
            ] as const
          ).map((option) => (
            <label
              key={option.value}
              className="flex cursor-pointer items-start gap-3 rounded-xl border bg-card p-3.5 has-checked:border-primary has-checked:bg-primary-subtle has-focus-visible:ring-2 has-focus-visible:ring-ring has-disabled:cursor-default"
            >
              <input
                type="radio"
                name="status"
                value={option.value}
                checked={selectedStatus === option.value}
                onChange={() => setSelectedStatus(option.value)}
                className="mt-1 size-4 shrink-0 accent-primary"
              />
              <span className="grid gap-0.5">
                <span className="text-base font-semibold">{USER_STATUS_LABELS[option.value]}</span>
                <span className="text-sm font-normal text-secondary-text">
                  {option.description}
                </span>
              </span>
            </label>
          ))}
        </fieldset>
        {isCurrentUser ? (
          <p className="text-sm font-normal text-secondary-text">
            You can&apos;t change your own account status.
          </p>
        ) : null}
        {state.error ? (
          <p role="alert" className="text-sm font-normal text-destructive">
            {state.error}
          </p>
        ) : null}
        {state.savedStatus === status && state.savedStatus === selectedStatus ? (
          <p role="status" className="text-sm font-normal text-status-success">
            Account status saved.
          </p>
        ) : null}
        <Button
          ref={triggerRef}
          type="submit"
          size="xl"
          className="h-11"
          isLoading={pending}
          disabled={isCurrentUser || selectedStatus === status}
        >
          Save
        </Button>
      </form>
      <AdminConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={`Suspend ${name}?`}
        description={`${name} won't be able to use the app until you change their status back.`}
        confirmLabel="Suspend"
        variant="destructive"
        action={formAction}
        pending={pending}
        error={state.error}
        triggerRef={triggerRef}
      >
        <input type="hidden" name="status" value="SUSPENDED" />
      </AdminConfirmDialog>
    </>
  )
}
