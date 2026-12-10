import { Fragment } from 'react'
import { CalendarDays, Clock, Languages, MapPin, XCircle } from 'lucide-react'

import { ConfirmActionButton } from '@/components/meetups/confirm-action-button'
import { AutoRefresh } from '@/components/layout/auto-refresh'
import { ConfirmProposalForm } from '@/components/meetups/confirm-proposal-form'
import { ChatComposer, DisabledComposer, ScrollToBottom } from '@/components/meetups/chat-composer'
import { Chip, MeetupStatusChip } from '@/components/meetups/meetup-status-chip'
import { ProposeTimeButton, ProposeTimeSheet } from '@/components/meetups/propose-time-sheet'
import { Button } from '@/components/ui/button'
import { formatChatDay, formatMeetupTime } from '@/lib/format'
import { getLanguageName } from '@/lib/constants/languages'
import {
  canChat,
  canProposeTime,
  hasOpenProposal,
  meetupLanguageCodes,
  type MeetupDetail
} from '@/lib/meetups'
import { todayIn } from '@/lib/time-zones'
import { cn } from '@/lib/utils'
import {
  acceptMeetupTimeAction,
  proposeMeetupTimeAction,
  sendMeetupMessageAction,
  withdrawMeetupTimeAction
} from '@/server/actions/meetups'

// How often an open chat checks for new messages, proposals and status changes (polling).
const CHAT_REFRESH_MS = 4000

type ChatRoomProps = {
  meetup: MeetupDetail
  viewerId: string
  otherName: string
  header: React.ReactNode
}

type TimelineItem =
  | { kind: 'message'; id: string; date: Date; body: string; isMine: boolean }
  | { kind: 'proposal'; id: string; date: Date }
  | { kind: 'scheduled'; id: string; date: Date }

function getTimeline(meetup: MeetupDetail, viewerId: string): TimelineItem[] {
  const items: TimelineItem[] = meetup.messages.map((message) => ({
    kind: 'message',
    id: message.id,
    date: message.createdAt,
    body: message.body,
    isMine: message.senderId === viewerId
  }))
  if (
    (meetup.status === 'SCHEDULED' || meetup.status === 'COMPLETED') &&
    meetup.scheduledFor &&
    meetup.scheduledAt
  ) {
    items.push({ kind: 'scheduled', id: 'scheduled', date: meetup.scheduledAt })
  }
  if (canProposeTime(meetup.status) && meetup.proposedFor && meetup.proposedAt) {
    items.push({ kind: 'proposal', id: 'proposal', date: meetup.proposedAt })
  }
  return items.sort((a, b) => a.date.getTime() - b.date.getTime())
}

export function ChatRoom({ meetup, viewerId, otherName, header }: ChatRoomProps) {
  const timeline = getTimeline(meetup, viewerId)
  const timeZone = meetup.location.timeZone
  const canPropose = canProposeTime(meetup.status)

  const room = (
    <div className="flex flex-1 flex-col">
      {/* Live updates while the meetup can still change (not after a refusal or cancellation). */}
      {meetup.status !== 'REFUSED' && meetup.status !== 'CANCELED' ? (
        <AutoRefresh intervalMs={CHAT_REFRESH_MS} />
      ) : null}
      {header}
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-2.5 px-4 pt-3 pb-4">
        <Banner meetup={meetup} otherName={otherName} />
        {timeline.map((item, index) => {
          const day = formatChatDay(item.date, timeZone)
          const showDay = index === 0 || formatChatDay(timeline[index - 1].date, timeZone) !== day
          return (
            <Fragment key={item.id}>
              {showDay ? <Caption>{day}</Caption> : null}
              {item.kind === 'message' ? (
                <MessageBubble body={item.body} isMine={item.isMine} />
              ) : item.kind === 'scheduled' ? (
                <ScheduledCard meetup={meetup} />
              ) : (
                <ProposalCard meetup={meetup} viewerId={viewerId} otherName={otherName} />
              )}
            </Fragment>
          )
        })}
        {meetup.status === 'PENDING' ? (
          <Caption>You can send more messages after {otherName} accepts.</Caption>
        ) : null}
        <ScrollToBottom watch={timeline.length} />
      </div>
      <footer className="sticky bottom-0 border-t bg-card px-4 pt-3 pb-4">
        <div className="mx-auto max-w-2xl">
          {canChat(meetup.status) ? (
            <ChatComposer
              action={sendMeetupMessageAction.bind(null, meetup.id)}
              leading={
                canPropose ? (
                  <ProposeTimeButton
                    aria-label="Set meetup time"
                    className="size-11 rounded-xl bg-primary-soft text-primary hover:bg-primary-soft/80"
                  >
                    <CalendarDays className="size-5.5" />
                  </ProposeTimeButton>
                ) : null
              }
            />
          ) : (
            <DisabledComposer
              placeholder={
                meetup.status === 'PENDING'
                  ? `Chat opens after ${otherName} accepts`
                  : 'This chat is closed'
              }
            />
          )}
        </div>
      </footer>
    </div>
  )

  if (!canPropose) return room

  return (
    <ProposeTimeSheet
      action={proposeMeetupTimeAction.bind(null, meetup.id)}
      otherName={otherName}
      cityName={meetup.location.name}
      today={todayIn(timeZone)}
      defaultMeetingPoint={meetup.meetingPoint ?? undefined}
      languages={meetupLanguageCodes(meetup).map((code) => ({ code, name: getLanguageName(code) }))}
      defaultLanguageCode={meetup.practiceLanguageCode ?? undefined}
    >
      {room}
    </ProposeTimeSheet>
  )
}

function Caption({ children }: { children: React.ReactNode }) {
  return <p className="text-center text-xs font-medium text-muted-foreground">{children}</p>
}

function Banner({ meetup, otherName }: { meetup: MeetupDetail; otherName: string }) {
  if (meetup.status === 'PENDING') {
    return (
      <BannerRow
        icon={<Clock className="size-4.5 text-cta-text" />}
        text={`Request sent · waiting for ${otherName}`}
        chip={<MeetupStatusChip meetup={meetup} className="px-2 py-0.5" />}
      />
    )
  }

  if (meetup.status === 'REFUSED' || meetup.status === 'CANCELED') {
    return (
      <BannerRow
        icon={<XCircle className="size-4.5" />}
        text={
          meetup.status === 'REFUSED'
            ? `${otherName} declined this request`
            : 'This meetup was canceled'
        }
        chip={<MeetupStatusChip meetup={meetup} />}
      />
    )
  }

  if (meetup.scheduledFor) {
    return (
      <BannerRow
        icon={<CalendarDays className="size-4.5" />}
        text={formatMeetupTime(meetup.scheduledFor, meetup.location)}
        chip={<MeetupStatusChip meetup={meetup} />}
      />
    )
  }

  if (hasOpenProposal(meetup)) return null

  return (
    <section className="grid gap-2.5 rounded-xl bg-primary-subtle p-3.5">
      <div className="flex items-start gap-2.5">
        <CalendarDays aria-hidden className="size-5 shrink-0 text-primary" />
        <div className="grid gap-0.5">
          <p className="text-sm font-semibold text-primary">Agreed on a time?</p>
          <p className="text-xs font-medium text-secondary-text">
            Add it to Local Buddies to earn badges and leave reviews after you meet.
          </p>
        </div>
      </div>
      <ProposeTimeButton className="h-9.5 w-full rounded-lg font-semibold">
        Set meetup time
      </ProposeTimeButton>
    </section>
  )
}

function BannerRow({
  icon,
  text,
  chip
}: {
  icon: React.ReactNode
  text: string
  chip: React.ReactNode
}) {
  return (
    <section className="flex items-center gap-2.5 rounded-xl bg-primary-subtle px-3 py-2.5 text-primary">
      <span aria-hidden className="shrink-0">
        {icon}
      </span>
      <p className="flex-1 text-sm font-semibold">{text}</p>
      {chip}
    </section>
  )
}

function MessageBubble({ body, isMine }: { body: string; isMine: boolean }) {
  return (
    <p
      className={cn(
        'max-w-[min(75%,20rem)] px-3.5 py-2.5 text-sm whitespace-pre-line',
        isMine
          ? 'self-end rounded-2xl rounded-br-md bg-primary text-primary-foreground'
          : 'self-start rounded-2xl rounded-bl-md border bg-card'
      )}
    >
      {body}
    </p>
  )
}

function PlanCard({
  title,
  when,
  meetingPoint,
  languageCode,
  align,
  tone,
  children
}: {
  title: string
  when: string
  meetingPoint: string | null
  // Language code to practice (null on older proposals that had none).
  languageCode: string | null
  align: 'start' | 'end' | 'center'
  tone: 'primary' | 'success' | 'muted'
  children: React.ReactNode
}) {
  return (
    <section
      className={cn(
        'grid w-full max-w-67 gap-2 rounded-2xl border-2 bg-card p-3.5',
        align === 'start' && 'self-start',
        align === 'end' && 'self-end',
        align === 'center' && 'self-center',
        tone === 'primary' && 'border-primary',
        tone === 'success' && 'border-status-success',
        tone === 'muted' && 'border-border opacity-70'
      )}
    >
      <p className="flex items-center gap-1.5 text-sm font-semibold text-primary">
        <CalendarDays aria-hidden className="size-4" />
        {title}
      </p>
      <p className="text-lg font-semibold">{when}</p>
      {meetingPoint ? (
        <p className="flex items-start gap-1.5 text-sm text-secondary-text">
          <MapPin aria-hidden className="mt-0.5 size-4 shrink-0" />
          {meetingPoint}
        </p>
      ) : null}
      {languageCode ? (
        <p className="flex items-start gap-1.5 text-sm text-secondary-text">
          <Languages aria-hidden className="mt-0.5 size-4 shrink-0" />
          Practicing {getLanguageName(languageCode)}
        </p>
      ) : null}
      {children}
    </section>
  )
}

function ScheduledCard({ meetup }: { meetup: MeetupDetail }) {
  if (!meetup.scheduledFor) return null
  return (
    <>
      <PlanCard
        title="Meetup plan"
        when={formatMeetupTime(meetup.scheduledFor, meetup.location)}
        meetingPoint={meetup.meetingPoint}
        languageCode={meetup.practiceLanguageCode}
        align="center"
        tone="success"
      >
        <Chip tone="success" className="justify-self-start py-0.5">
          {meetup.status === 'COMPLETED' ? 'Completed' : 'Scheduled'}
        </Chip>
      </PlanCard>
      <Caption>Time confirmed. Your meetup is saved in Meetups.</Caption>
    </>
  )
}

function ProposalCard({
  meetup,
  viewerId,
  otherName
}: {
  meetup: MeetupDetail
  viewerId: string
  otherName: string
}) {
  if (!meetup.proposedFor) return null

  const isMine = meetup.proposedById === viewerId
  const isOpen = hasOpenProposal(meetup)
  const isReschedule = meetup.status === 'SCHEDULED' && meetup.scheduledFor !== null
  const currentTime = meetup.scheduledFor
    ? formatMeetupTime(meetup.scheduledFor, meetup.location)
    : null

  let caption: string
  if (!isOpen) {
    caption = 'This time has passed. Set a new one with the calendar button.'
  } else if (isMine) {
    caption = isReschedule
      ? `Until ${otherName} confirms, the meetup stays on ${currentTime}.`
      : `${otherName} can confirm it. Wrong time? Withdraw it and set a new one.`
  } else {
    caption = isReschedule
      ? `${otherName} wants to change the time. If you don't confirm, the meetup stays on ${currentTime}.`
      : `Not what you agreed? Chat with ${otherName}, or set the correct time with the calendar button.`
  }

  return (
    <>
      <PlanCard
        title={isReschedule ? 'New meetup time' : 'Meetup plan'}
        when={formatMeetupTime(meetup.proposedFor, meetup.location)}
        meetingPoint={meetup.proposedMeetingPoint}
        languageCode={meetup.proposedLanguageCode}
        align={isMine ? 'end' : 'start'}
        tone={isOpen ? 'primary' : 'muted'}
      >
        {!isOpen ? (
          <Chip tone="muted" className="justify-self-start py-0.5">
            Time passed
          </Chip>
        ) : isMine ? (
          <>
            <Chip tone="warning" className="justify-self-start py-0.5">
              Waiting for {otherName} to confirm
            </Chip>
            <ConfirmActionButton
              action={withdrawMeetupTimeAction.bind(null, meetup.id)}
              title="Withdraw this proposal?"
              description={`${otherName} won't be able to confirm this time anymore.`}
              confirmLabel="Withdraw"
              variant="outline"
              className="h-10.5 rounded-xl border-2 border-primary font-semibold text-primary"
            >
              Withdraw
            </ConfirmActionButton>
          </>
        ) : (
          <ConfirmProposalForm
            action={acceptMeetupTimeAction.bind(null, meetup.id)}
            proposedAt={meetup.proposedAt?.toISOString() ?? ''}
          />
        )}
      </PlanCard>
      <Caption>{caption}</Caption>
    </>
  )
}
