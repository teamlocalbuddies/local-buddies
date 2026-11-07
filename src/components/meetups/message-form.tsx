'use client'

import { useActionState } from 'react'

import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { MESSAGE_MAX_LENGTH } from '@/lib/validations/meetup'
import type { MessageFormState } from '@/server/actions/meetups'

type MessageFormProps = {
  // sendMeetupMessageAction with the meetup id already bound (done in the Server Component).
  action: (prev: MessageFormState, formData: FormData) => Promise<MessageFormState>
}

export function MessageForm({ action }: MessageFormProps) {
  const [state, formAction, pending] = useActionState(action, {})
  const errors = state.fieldErrors?.body

  // React resets the form after each submit; on an error we put the text back with defaultValue.
  return (
    <form action={formAction} className="grid gap-2" noValidate>
      <Textarea
        name="body"
        aria-label="Message"
        placeholder="Write a message…"
        rows={3}
        maxLength={MESSAGE_MAX_LENGTH}
        defaultValue={state.values?.body}
        aria-invalid={errors?.length ? true : undefined}
      />
      {errors?.length ? <p className="text-sm text-destructive">{errors[0]}</p> : null}
      {state.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" className="justify-self-end" isLoading={pending}>
        Send
      </Button>
    </form>
  )
}
