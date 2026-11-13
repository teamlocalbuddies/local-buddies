'use client'

import { useActionState } from 'react'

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
  // Today in the guide's city ("YYYY-MM-DD"), the earliest day the date pickers allow.
  today: string
}

export function RequestMeetupForm({
  action,
  languages,
  defaultLanguageCode,
  today
}: RequestMeetupFormProps) {
  const [state, formAction, pending] = useActionState(action, {})

  return (
    // The key re-creates the form after an error so the fields keep what the user typed
    // (React's automatic form reset would empty them).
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

      {/* No time yet: the traveler says which days they're available, and they agree on a time
          in the chat after the local guide accepts. */}
      <fieldset className="grid gap-1.5">
        <legend className="mb-1.5 text-sm font-semibold">When are you available?</legend>
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="availableFrom">From</Label>
            <Input
              id="availableFrom"
              name="availableFrom"
              type="date"
              min={today}
              defaultValue={state.values?.availableFrom}
            />
            <FieldError errors={state.fieldErrors?.availableFrom} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="availableUntil">Until</Label>
            <Input
              id="availableUntil"
              name="availableUntil"
              type="date"
              min={today}
              defaultValue={state.values?.availableUntil}
            />
            <FieldError errors={state.fieldErrors?.availableUntil} />
          </div>
        </div>
      </fieldset>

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
