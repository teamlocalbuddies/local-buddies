'use client'

import { useActionState, useEffect, useRef } from 'react'
import { Send } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { MESSAGE_MAX_LENGTH } from '@/lib/validations/meetup'
import type { MessageFormState } from '@/server/actions/meetups'

const INPUT_CLASS = 'h-12.5 flex-1 rounded-xl border-border-strong px-3.5'
const SEND_CLASS = 'size-12 rounded-3xl'
const SEND_FAILED = "Couldn't send. Check your connection and try again."

type ChatComposerProps = {
  action: (prev: MessageFormState, formData: FormData) => Promise<MessageFormState>
  leading?: React.ReactNode
}

export function ChatComposer({ action, leading }: ChatComposerProps) {
  const [state, formAction, pending] = useActionState<MessageFormState, FormData>(
    async (prev, formData) => {
      try {
        return await action(prev, formData)
      } catch {
        return {
          error: SEND_FAILED,
          values: { body: String(formData.get('body') ?? '') }
        }
      }
    },
    {}
  )
  const error = state.fieldErrors?.body?.[0] ?? state.error

  return (
    <form action={formAction} className="grid gap-2" noValidate>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <div className="flex items-center gap-2.5">
        {leading}
        <Input
          name="body"
          aria-label="Message"
          autoComplete="off"
          maxLength={MESSAGE_MAX_LENGTH}
          placeholder="Type a message…"
          defaultValue={state.values?.body}
          aria-invalid={error ? true : undefined}
          className={INPUT_CLASS}
        />
        <Button
          type="submit"
          variant="cta"
          aria-label="Send"
          isLoading={pending}
          className={SEND_CLASS}
        >
          <Send className="size-5" />
        </Button>
      </div>
    </form>
  )
}

export function DisabledComposer({ placeholder }: { placeholder: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <Input
        aria-label="Message"
        disabled
        placeholder={placeholder}
        className={cn(INPUT_CLASS, 'disabled:bg-background disabled:opacity-100')}
      />
      <Button aria-label="Send" disabled className={cn(SEND_CLASS, 'bg-border text-foreground')}>
        <Send className="size-5" />
      </Button>
    </div>
  )
}

export function ScrollToBottom({ watch }: { watch: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.scrollIntoView({ block: 'end' })
  }, [watch])
  return <div ref={ref} />
}
