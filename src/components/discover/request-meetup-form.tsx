'use client'

import { useActionState, useState } from 'react'
import { Heart, Info, Send, X } from 'lucide-react'

import { DatePicker } from '@/components/form/date-picker'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { REQUEST_MESSAGE_MAX_LENGTH } from '@/lib/validations/meetup'
import type { MeetupRequestFormState } from '@/server/actions/meetups'

const FORM_ID = 'request-meetup-form'

type RequestMeetupFormProps = {
  // requestMeetupAction with the local guide's id already bound (done in the Server Component).
  action: (prev: MeetupRequestFormState, formData: FormData) => Promise<MeetupRequestFormState>
  guideName: string
  // Languages the traveler can practice: the local guide's native languages. Names are built on
  // the server (Intl.DisplayNames can differ between Node and the browser → hydration errors).
  languages: { code: string; name: string }[]
  defaultLanguageCode?: string
  // Today in the guide's city ("YYYY-MM-DD"), the earliest day the date pickers allow.
  today: string
}

export function RequestMeetupForm({
  action,
  guideName,
  languages,
  defaultLanguageCode,
  today
}: RequestMeetupFormProps) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [state, formAction, pending] = useActionState(
    async (prev: MeetupRequestFormState, formData: FormData) => {
      const result = await action(prev, formData)
      setConfirmOpen(false)
      return result
    },
    {}
  )
  const [body, setBody] = useState('')

  return (
    <>
      <form
        id={FORM_ID}
        key={JSON.stringify(state.values ?? null)}
        action={formAction}
        className="flex flex-col gap-2.5 border-t bg-card px-4 pt-3 pb-4"
        noValidate
      >
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-2.5">
          <div className="grid gap-1.5">
            <Label htmlFor="practiceLanguageCode" className="font-semibold">
              Language
            </Label>
            <select
              id="practiceLanguageCode"
              name="practiceLanguageCode"
              defaultValue={state.values?.practiceLanguageCode ?? defaultLanguageCode}
              className="h-11 rounded-xl border border-border-strong bg-card px-3.5 text-base"
            >
              {languages.map((language) => (
                <option key={language.code} value={language.code}>
                  {language.name}
                </option>
              ))}
            </select>
            <FieldError errors={state.fieldErrors?.practiceLanguageCode} />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="grid gap-1.5">
              <Label htmlFor="availableFrom" className="font-semibold">
                From
              </Label>
              <DatePicker
                id="availableFrom"
                name="availableFrom"
                min={today}
                defaultValue={state.values?.availableFrom}
                placeholder="Pick a day"
                displayFormat="MMM d"
                aria-invalid={Boolean(state.fieldErrors?.availableFrom)}
              />
              <FieldError errors={state.fieldErrors?.availableFrom} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="availableUntil" className="font-semibold">
                Until
              </Label>
              <DatePicker
                id="availableUntil"
                name="availableUntil"
                min={today}
                defaultValue={state.values?.availableUntil}
                placeholder="Pick a day"
                displayFormat="MMM d"
                aria-invalid={Boolean(state.fieldErrors?.availableUntil)}
              />
              <FieldError errors={state.fieldErrors?.availableUntil} />
            </div>
          </div>

          <div className="grid gap-1.5">
            <div className="flex items-center gap-2">
              <Label htmlFor="body" className="flex-1 font-semibold">
                Message to {guideName}
              </Label>
              <span className="text-xs font-medium text-muted-foreground">
                {body.length} / {REQUEST_MESSAGE_MAX_LENGTH}
              </span>
            </div>
            <Textarea
              id="body"
              name="body"
              rows={2}
              maxLength={REQUEST_MESSAGE_MAX_LENGTH}
              placeholder="Say hi and tell them what you'd like to do together…"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              className="min-h-18 rounded-xl border-border-strong px-3.5 py-3 text-base"
            />
            <FieldError errors={state.fieldErrors?.body} />
          </div>

          {state.error ? (
            <p role="alert" className="text-sm text-destructive">
              {state.error}
            </p>
          ) : null}

          <Button
            type="button"
            variant="cta"
            size="xl"
            disabled={body.trim() === ''}
            onClick={() => setConfirmOpen(true)}
          >
            <Send className="size-5" />
            Send request
          </Button>
        </div>
      </form>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent
          showCloseButton={false}
          aria-describedby={undefined}
          className="max-w-[calc(100%-2.5rem)] gap-3.5 rounded-3xl bg-card p-5 shadow-lg ring-0 sm:max-w-sm"
        >
          <div className="flex items-center gap-2">
            <DialogTitle className="flex-1 text-xl font-bold">Before you send</DialogTitle>
            <DialogClose
              aria-label="Close"
              className="rounded text-secondary-text outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <X className="size-5.5" />
            </DialogClose>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl bg-primary-subtle px-3.5 py-3 text-sm text-primary">
            <Info aria-hidden className="size-4.5 shrink-0" />
            <p>Once {guideName} accepts, you can chat and plan your meetup together.</p>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl bg-cta-subtle px-3.5 py-3 text-sm">
            <Heart aria-hidden className="size-4.5 shrink-0 text-cta-text" />
            <div className="flex flex-col gap-0.5">
              <p className="font-semibold text-cta-text">Optional thank-you</p>
              <p className="text-secondary-text">
                If you like, you can treat {guideName} to a meal or cover transport costs you both
                agree on. It&apos;s up to you — Local Buddies doesn&apos;t require, process or check
                any payments.
              </p>
            </div>
          </div>

          <Button type="submit" form={FORM_ID} variant="cta" size="xl" isLoading={pending}>
            Submit
          </Button>
          <DialogClose className="rounded-lg py-2.5 text-base font-bold text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
            Cancel
          </DialogClose>
        </DialogContent>
      </Dialog>
    </>
  )
}

function FieldError({ errors }: { errors?: string[] }) {
  return errors?.length ? <p className="text-sm text-destructive">{errors[0]}</p> : null
}
