'use client'

import { useActionState, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { MESSAGE_MAX_LENGTH } from '@/lib/validations/meetup'
import type { MeetupRequestFormState } from '@/server/actions/meetups'

type RequestMeetupFormProps = {
  // requestMeetupAction with the local guide's id already bound (done in the Server Component).
  action: (prev: MeetupRequestFormState, formData: FormData) => Promise<MeetupRequestFormState>
  // Languages the traveler can practice: the local guide's native languages. Names are built on
  // the server (Intl.DisplayNames can differ between Node and the browser → hydration errors).
  languages: { code: string; name: string }[]
  defaultLanguageCode?: string
}

export function RequestMeetupForm({
  action,
  languages,
  defaultLanguageCode
}: RequestMeetupFormProps) {
  const [state, formAction, pending] = useActionState(action, {})
  // The date picker is controlled so it keeps its value if the server returns an error.
  // Past dates are rejected by the server (meetupRequestSchema).
  const [localDateTime, setLocalDateTime] = useState('')

  // datetime-local has no time zone ("2026-11-08T15:30"). The browser knows the user's time zone,
  // so we convert it to a full ISO date here and send that in a hidden field.
  const scheduledForIso = localDateTime ? new Date(localDateTime).toISOString() : ''

  return (
    // The key re-creates the form after an error so the language <select> keeps the user's choice
    // (React's automatic form reset would put it back on the first option).
    <form
      key={JSON.stringify(state.values ?? null)}
      action={formAction}
      className="grid gap-4 rounded-xl border bg-card p-4"
      noValidate
    >
      <h2 className="text-lg font-semibold">Send a meetup request</h2>

      <div className="grid gap-1.5">
        <Label htmlFor="practiceLanguageCode">Language to practice</Label>
        <select
          id="practiceLanguageCode"
          name="practiceLanguageCode"
          defaultValue={state.values?.practiceLanguageCode ?? defaultLanguageCode}
          className="h-9 rounded-md border bg-background px-2 text-sm"
        >
          {languages.map((language) => (
            <option key={language.code} value={language.code}>
              {language.name}
            </option>
          ))}
        </select>
        <FieldError errors={state.fieldErrors?.practiceLanguageCode} />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="scheduledForLocal">Date and time</Label>
        <Input
          id="scheduledForLocal"
          type="datetime-local"
          value={localDateTime}
          onChange={(event) => setLocalDateTime(event.target.value)}
        />
        <input type="hidden" name="scheduledFor" value={scheduledForIso} />
        <FieldError errors={state.fieldErrors?.scheduledFor} />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="body">First message</Label>
        <Textarea
          id="body"
          name="body"
          rows={4}
          maxLength={MESSAGE_MAX_LENGTH}
          placeholder="Say hi and tell them what you'd like to do together…"
          defaultValue={state.values?.body}
        />
        <FieldError errors={state.fieldErrors?.body} />
      </div>

      {state.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}

      <Button type="submit" variant="cta" isLoading={pending}>
        Send request
      </Button>
    </form>
  )
}

function FieldError({ errors }: { errors?: string[] }) {
  return errors?.length ? <p className="text-sm text-destructive">{errors[0]}</p> : null
}
