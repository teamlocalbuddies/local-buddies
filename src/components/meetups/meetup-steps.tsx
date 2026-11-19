import { Check, X } from 'lucide-react'

import { formatMonthDay } from '@/lib/format'
import type { MeetupDetail, MeetupRole } from '@/lib/meetups'
import { cn } from '@/lib/utils'

type Step = {
  label: string
  date: Date | null
  hint: string
  stopped?: boolean
}

function getSteps(meetup: MeetupDetail, viewerRole: MeetupRole, otherName: string): Step[] {
  const completedAt =
    meetup.status === 'COMPLETED' && meetup.travelerCompletedAt && meetup.localGuideCompletedAt
      ? new Date(
          Math.max(meetup.travelerCompletedAt.getTime(), meetup.localGuideCompletedAt.getTime())
        )
      : null

  const steps: Step[] = [
    { label: 'Requested', date: meetup.invitedAt, hint: '' },
    meetup.refusedAt
      ? { label: 'Declined', date: meetup.refusedAt, hint: '', stopped: true }
      : {
          label: 'Accepted',
          date: meetup.acceptedAt,
          hint: viewerRole === 'traveler' ? `Waiting for ${otherName}` : 'Waiting for you'
        },
    { label: 'Time set', date: meetup.scheduledAt, hint: 'Agree on it in chat' }
  ]

  const myConfirmation =
    viewerRole === 'traveler' ? meetup.travelerCompletedAt : meetup.localGuideCompletedAt
  const otherConfirmation =
    viewerRole === 'traveler' ? meetup.localGuideCompletedAt : meetup.travelerCompletedAt
  const isConfirming = !completedAt && Boolean(myConfirmation || otherConfirmation)
  if (myConfirmation || otherConfirmation) {
    steps.push(
      {
        label: myConfirmation ? 'You confirmed' : 'You confirm',
        date: myConfirmation,
        hint: 'Waiting'
      },
      {
        label: otherConfirmation ? `${otherName} confirmed` : `${otherName} confirms`,
        date: otherConfirmation,
        hint: 'Waiting'
      }
    )
  }
  if (!isConfirming) {
    steps.push({ label: 'Completed', date: completedAt, hint: 'Both confirm' })
  }

  if (meetup.refusedAt) return steps.slice(0, 2)
  if (meetup.canceledAt) {
    const done = steps.filter((step) => step.date !== null)
    return [...done, { label: 'Canceled', date: meetup.canceledAt, hint: '', stopped: true }]
  }
  return steps
}

export function MeetupSteps({
  meetup,
  viewerRole,
  otherName
}: {
  meetup: MeetupDetail
  viewerRole: MeetupRole
  otherName: string
}) {
  const steps = getSteps(meetup, viewerRole, otherName)

  return (
    <section className="grid gap-3 rounded-2xl border bg-card p-4">
      <h2 className="text-sm font-semibold text-muted-foreground">Status</h2>
      <ol className="grid gap-3">
        {steps.map((step) => {
          const isDone = step.date !== null
          return (
            <li key={step.label} className="flex items-center gap-3">
              <span
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center rounded-xl text-primary-foreground',
                  !isDone && 'border-2 border-border-strong bg-card',
                  isDone && (step.stopped ? 'bg-muted-foreground' : 'bg-status-success')
                )}
              >
                {isDone ? (
                  step.stopped ? (
                    <X aria-hidden className="size-3.5" />
                  ) : (
                    <Check aria-hidden className="size-3.5" />
                  )
                ) : null}
              </span>
              <span
                className={cn('flex-1 text-base font-semibold', !isDone && 'text-muted-foreground')}
              >
                {step.label}
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                {step.date ? formatMonthDay(step.date, meetup.location.timeZone) : step.hint}
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
