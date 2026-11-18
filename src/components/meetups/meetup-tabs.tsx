import Link from 'next/link'

import { cn } from '@/lib/utils'

export type MeetupTab = 'upcoming' | 'past'

export function MeetupTabs({ basePath, current }: { basePath: string; current: MeetupTab }) {
  const tabs = [
    { value: 'upcoming', label: 'Upcoming', href: basePath },
    { value: 'past', label: 'Past', href: `${basePath}?tab=past` }
  ] as const

  return (
    <nav className="flex gap-1 rounded-xl bg-border p-1">
      {tabs.map((item) => (
        <Link
          key={item.value}
          href={item.href}
          aria-current={current === item.value ? 'page' : undefined}
          className={cn(
            'flex flex-1 justify-center rounded-lg px-3 py-2 text-sm font-semibold',
            current === item.value ? 'bg-card text-primary' : 'text-secondary-text'
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  )
}
