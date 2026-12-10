'use client'

import { createContext, useActionState, useContext, useState } from 'react'

import { DatePicker } from '@/components/form/date-picker'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet'
import { MEETING_POINT_MAX_LENGTH } from '@/lib/validations/meetup'
import type { ProposalFormState } from '@/server/actions/meetups'

const OpenSheetContext = createContext<() => void>(() => {})

type ProposeTimeSheetProps = {
  action: (prev: ProposalFormState, formData: FormData) => Promise<ProposalFormState>
  otherName: string
  cityName: string
  today: string
  defaultMeetingPoint?: string
  // Languages one of the two speaks natively (meetupLanguageCodes). Names are built on the server.
  languages: { code: string; name: string }[]
  // The meetup's current language, if it has one.
  defaultLanguageCode?: string
  children: React.ReactNode
}

export function ProposeTimeSheet({
  action,
  otherName,
  cityName,
  today,
  defaultMeetingPoint,
  languages,
  defaultLanguageCode,
  children
}: ProposeTimeSheetProps) {
  const [open, setOpen] = useState(false)
  const [state, formAction, pending] = useActionState(
    async (prev: ProposalFormState, formData: FormData) => {
      try {
        const result = await action(prev, formData)
        if (result.saved) setOpen(false)
        return result
      } catch {
        return {
          error: "Couldn't send. Check your connection and try again.",
          values: {
            date: String(formData.get('date') ?? ''),
            time: String(formData.get('time') ?? ''),
            meetingPoint: String(formData.get('meetingPoint') ?? ''),
            languageCode: String(formData.get('languageCode') ?? '')
          }
        }
      }
    },
    {}
  )
  const values = state.saved ? undefined : state.values

  return (
    <OpenSheetContext value={() => setOpen(true)}>
      {children}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="bottom"
          className="mx-auto w-full gap-3.5 rounded-t-3xl px-4 pt-2.5 pb-6 sm:max-w-md"
        >
          <div aria-hidden className="mx-auto h-1.25 w-10 rounded-full bg-border-strong" />
          <SheetHeader className="gap-3.5 p-0">
            <SheetTitle className="text-xl font-bold">Set meetup time</SheetTitle>
            <SheetDescription className="text-sm text-secondary-text">
              Save the date, time, place and language you agreed on in chat. {otherName} will
              confirm it. Times are in {cityName} time.
            </SheetDescription>
          </SheetHeader>
          <form key={JSON.stringify(state)} action={formAction} className="grid gap-3.5" noValidate>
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
              <Input
                id="time"
                name="time"
                type="time"
                className="h-12 rounded-xl px-3.5"
                defaultValue={values?.time}
                aria-invalid={Boolean(state.fieldErrors?.time)}
              />
              <FieldError errors={state.fieldErrors?.time} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="meetingPoint">Meeting point</Label>
              <Input
                id="meetingPoint"
                name="meetingPoint"
                className="h-12 rounded-xl px-3.5"
                maxLength={MEETING_POINT_MAX_LENGTH}
                placeholder="e.g. Café Medina, 780 Richards St"
                defaultValue={values?.meetingPoint ?? defaultMeetingPoint}
                aria-invalid={Boolean(state.fieldErrors?.meetingPoint)}
              />
              <FieldError errors={state.fieldErrors?.meetingPoint} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="languageCode">Language to practice</Label>
              <select
                id="languageCode"
                name="languageCode"
                // One option: nothing to choose. Otherwise the meetup's current language, if any.
                defaultValue={
                  values?.languageCode ??
                  (languages.length === 1 ? languages[0].code : (defaultLanguageCode ?? ''))
                }
                aria-invalid={Boolean(state.fieldErrors?.languageCode)}
                className="h-12 rounded-xl border border-border-strong bg-card px-3.5 text-base"
              >
                <option value="" disabled>
                  Choose a language
                </option>
                {languages.map((language) => (
                  <option key={language.code} value={language.code}>
                    {language.name}
                  </option>
                ))}
              </select>
              <FieldError errors={state.fieldErrors?.languageCode} />
            </div>
            {state.error ? (
              <p role="alert" className="text-sm text-destructive">
                {state.error}
              </p>
            ) : null}
            <Button type="submit" variant="cta" size="xl" isLoading={pending}>
              Send to {otherName}
            </Button>
          </form>
        </SheetContent>
      </Sheet>
    </OpenSheetContext>
  )
}

export function ProposeTimeButton(props: Omit<React.ComponentProps<typeof Button>, 'onClick'>) {
  const openSheet = useContext(OpenSheetContext)
  return <Button type="button" onClick={openSheet} {...props} />
}

function FieldError({ errors }: { errors?: string[] }) {
  return errors?.length ? <p className="text-sm text-destructive">{errors[0]}</p> : null
}
