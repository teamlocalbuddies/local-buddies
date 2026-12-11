'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'
import { ChevronRight, MapPin, Send } from 'lucide-react'

import { ScrollToBottom } from '@/components/meetups/chat-composer'
import { DesignImage } from '@/components/onboarding/design-image'
import { ProfilePhoto } from '@/components/profile/profile-photo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type {
  BuddyReply,
  GuideSearchCard,
  GuideSearchChoice,
  GuideSearchState,
  GuideSearchStep
} from '@/lib/guide-search-chat'
import { GUIDE_SEARCH_UNAVAILABLE_MESSAGE } from '@/lib/constants/guide-search'
import { cn } from '@/lib/utils'
import { GUIDE_SEARCH_QUERY_MAX_LENGTH, type GuideSearchTurn } from '@/lib/validations/guide-search'
import { sendGuideSearchTurnAction } from '@/server/actions/guide-search'

type ChatEntry = { from: 'traveler'; text: string } | ({ from: 'buddy' } & BuddyReply)

type GuideSearchChatProps = {
  initial: GuideSearchStep
  header: React.ReactNode
}

export function GuideSearchChat({ initial, header }: GuideSearchChatProps) {
  const [entries, setEntries] = useState<ChatEntry[]>(() =>
    initial.replies.map((reply) => ({ from: 'buddy', ...reply }))
  )
  const [state, setState] = useState<GuideSearchState>({
    slots: initial.slots,
    askedForMore: initial.askedForMore
  })
  const [closed, setClosed] = useState(initial.closed)
  const [query, setQuery] = useState('')
  const [pending, startTransition] = useTransition()

  function addEntries(...newEntries: ChatEntry[]) {
    setEntries((current) => [...current, ...newEntries])
  }

  function sendTurn(travelerText: string, turn: Partial<GuideSearchTurn>) {
    addEntries({ from: 'traveler', text: travelerText })
    startTransition(async () => {
      try {
        const next = await sendGuideSearchTurnAction({ ...state, ...turn })
        startTransition(() => {
          setState({ slots: next.slots, askedForMore: next.askedForMore })
          setClosed(next.closed)
          addEntries(...next.replies.map((reply) => ({ from: 'buddy' as const, ...reply })))
        })
      } catch {
        startTransition(() => {
          setClosed(true)
          addEntries({ from: 'buddy', text: GUIDE_SEARCH_UNAVAILABLE_MESSAGE })
        })
      }
    })
  }

  function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = query.trim()
    if (!text || pending || closed) return
    setQuery('')
    sendTurn(text, { message: text })
  }

  function choose(choice: GuideSearchChoice) {
    sendTurn(choice.label, {
      slots: { ...state.slots, ...choice.patch },
      action: choice.action
    })
  }

  return (
    <div className="flex flex-1 flex-col">
      {header}
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-2.5 px-4 pt-3 pb-4">
        {entries.map((entry, index) =>
          entry.from === 'traveler' ? (
            <p
              key={index}
              className="max-w-[min(75%,20rem)] self-end rounded-2xl rounded-br-md bg-primary px-3.5 py-2.5 text-sm whitespace-pre-line text-primary-foreground"
            >
              {entry.text}
            </p>
          ) : (
            <BuddyMessage
              key={index}
              text={entry.text}
              guides={entry.guides}
              choices={
                index === entries.length - 1 && !pending && !closed ? entry.choices : undefined
              }
              onChoose={choose}
            />
          )
        )}
        {pending ? <BuddyMessage text="Thinking…" muted /> : null}
      </div>
      <footer className="sticky bottom-0 border-t bg-card px-4 pt-3 pb-4">
        {closed ? (
          <Button asChild variant="outline" className="mx-auto flex h-12 w-full max-w-2xl">
            <Link href="/traveler/discover">Back to Discover</Link>
          </Button>
        ) : (
          <form onSubmit={send} className="mx-auto flex max-w-2xl items-center gap-2.5">
            <Input
              name="message"
              aria-label="Message to Local Buddy"
              autoComplete="off"
              maxLength={GUIDE_SEARCH_QUERY_MAX_LENGTH}
              placeholder="e.g. Tokyo, ramen shops and nightlife"
              value={query}
              disabled={pending}
              onChange={(event) => setQuery(event.target.value)}
              className="h-12.5 flex-1 rounded-xl border-border-strong px-3.5"
            />
            <Button
              type="submit"
              variant="cta"
              aria-label="Send"
              isLoading={pending}
              disabled={!query.trim()}
              className="size-12 rounded-3xl"
            >
              <Send className="size-5" />
            </Button>
          </form>
        )}
      </footer>
      <ScrollToBottom watch={entries.length * 2 + Number(pending)} />
    </div>
  )
}

function BuddyMessage({
  text,
  guides,
  choices,
  onChoose,
  muted = false
}: {
  text: string
  guides?: GuideSearchCard[]
  choices?: GuideSearchChoice[]
  onChoose?: (choice: GuideSearchChoice) => void
  muted?: boolean
}) {
  return (
    <div className="flex items-start gap-2">
      <DesignImage name="mascot" size={32} />
      <div className="grid max-w-[min(85%,24rem)] gap-2">
        <p
          className={cn(
            'justify-self-start rounded-2xl rounded-bl-md border bg-card px-3.5 py-2.5 text-sm whitespace-pre-line',
            muted && 'text-muted-foreground'
          )}
        >
          {text}
        </p>
        {guides?.map((guide) => (
          <GuideCard key={guide.id} guide={guide} />
        ))}
        {choices && onChoose ? (
          <div className="flex flex-wrap gap-2">
            {choices.map((choice) => (
              <Button
                key={choice.label}
                type="button"
                variant="outline"
                onClick={() => onChoose(choice)}
                className="h-9 rounded-full px-3.5 text-sm font-semibold text-primary"
              >
                {choice.action === 'change-country' ? <MapPin /> : null}
                {choice.label}
              </Button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}

function GuideCard({ guide }: { guide: GuideSearchCard }) {
  return (
    <Link
      href={`/traveler/discover/${guide.id}`}
      className="flex items-center gap-3 rounded-xl border bg-card p-3 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <ProfilePhoto photoUrl={guide.photoUrl} character={guide.character} size={44} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-base font-semibold">
          {guide.name}
          {guide.locationName ? (
            <span className="font-normal text-muted-foreground"> · {guide.locationName}</span>
          ) : null}
        </span>
        {guide.reason ? <span className="text-sm text-secondary-text">{guide.reason}</span> : null}
      </span>
      <ChevronRight className="size-5 shrink-0 text-primary" />
    </Link>
  )
}
