'use client'

import { useActionState } from 'react'

import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/form/date-picker'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MEETING_POINT_MAX_LENGTH } from '@/lib/validations/meetup'
import type { ProposalFormState } from '@/server/actions/meetups'

type ProposeTimeFormProps = {
  // proposeMeetupTimeAction with the meetup id already bound (done in the Server Component).
  action: (prev: ProposalFormState, formData: FormData) => Promise<ProposalFormState>
  heading: string
  // The meetup's city: the date and time are in its time zone.
  cityName: string
  // Today in the city ("YYYY-MM-DD"), the earliest day the date picker allows.
  today: string
  // Prefilled meeting point (the current one, when rescheduling).
  defaultMeetingPoint?: string
}

// "Agreed on place and time?": propose a date, time and meeting point. The other person accepts it.
export function ProposeTimeForm({
  action,
  heading,
  cityName,
  today,
  defaultMeetingPoint
}: ProposeTimeFormProps) {
  const [state, formAction, pending] = useActionState(action, {})
  // After a successful proposal the form is emptied; after an error it keeps what was typed.
  const values = state.saved ? undefined : state.values

  return (
    <form
      key={JSON.stringify(state)}
      action={formAction}
      className="grid gap-3 rounded-xl border bg-card p-4"
      noValidate
    >
      <h2 className="text-lg font-semibold">{heading}</h2>
      <p className="text-sm text-muted-foreground">
        Propose it here and the other person can accept it. Times are in {cityName} time.
      </p>
      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-1.5">
          <Label htmlFor="date">Date</Label>
          <DatePicker
            id="date"
            name="date"
            min={today}
            defaultValue={values?.date}
            displayFormat="EEE, MMM d"
            aria-invalid={Boolean(state.fieldErrors?.date)}
          />
          <FieldError errors={state.fieldErrors?.date} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="time">Time</Label>
          <Input id="time" name="time" type="time" defaultValue={values?.time} />
          <FieldError errors={state.fieldErrors?.time} />
        </div>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="meetingPoint">Meeting point</Label>
        <Input
          id="meetingPoint"
          name="meetingPoint"
          maxLength={MEETING_POINT_MAX_LENGTH}
          placeholder="e.g. Café Medina, 780 Richards St"
          defaultValue={values?.meetingPoint ?? defaultMeetingPoint}
        />
        <FieldError errors={state.fieldErrors?.meetingPoint} />
      </div>
      {state.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" isLoading={pending}>
        Propose this time
      </Button>
    </form>
  )
}

function FieldError({ errors }: { errors?: string[] }) {
  return errors?.length ? <p className="text-sm text-destructive">{errors[0]}</p> : null
}
