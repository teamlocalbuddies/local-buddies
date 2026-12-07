import Link from 'next/link'
import { CalendarDays } from 'lucide-react'

import { PersonSummary } from '@/components/meetups/person-summary'
import type { AvatarCode } from '@/lib/constants/avatars'

type MeetupCardProps = {
  href: string
  name: string
  photoUrl: string | null
  character: AvatarCode
  city: string
  when: string
  chip: React.ReactNode
  footer?: React.ReactNode
  children?: React.ReactNode
}

export function MeetupCard({
  href,
  name,
  photoUrl,
  character,
  city,
  when,
  chip,
  footer,
  children
}: MeetupCardProps) {
  return (
    <div className="flex flex-col gap-2.5 rounded-2xl border bg-card p-4 has-[a.card-link:hover]:bg-primary-subtle">
      <Link
        href={href}
        className="card-link flex flex-col gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <PersonSummary
          name={name}
          photoUrl={photoUrl}
          character={character}
          subtitle={city}
          aside={chip}
        />
        <span className="flex items-center gap-2.5">
          <CalendarDays aria-hidden className="size-4.5 shrink-0 text-secondary-text" />
          <span className="text-base font-semibold">{when}</span>
        </span>
        {children}
      </Link>
      {footer ? <div className="flex items-center gap-2">{footer}</div> : null}
    </div>
  )
}
