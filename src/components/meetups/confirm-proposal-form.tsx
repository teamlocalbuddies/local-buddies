'use client'

import { useActionState } from 'react'

import { Button } from '@/components/ui/button'
import type { AcceptTimeState } from '@/server/actions/meetups'

type ConfirmProposalFormProps = {
  action: (prev: AcceptTimeState, formData: FormData) => Promise<AcceptTimeState>
  proposedAt: string
}

export function ConfirmProposalForm({ action, proposedAt }: ConfirmProposalFormProps) {
  const [state, formAction, pending] = useActionState(action, {})

  return (
    <form action={formAction} className="grid gap-2">
      <input type="hidden" name="proposedAt" value={proposedAt} />
      <Button
        type="submit"
        variant="cta"
        className="h-10.5 rounded-xl font-semibold"
        isLoading={pending}
      >
        Confirm
      </Button>
      {state.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
    </form>
  )
}
