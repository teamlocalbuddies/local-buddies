'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CalendarDays, Compass, Inbox, UserRound } from 'lucide-react'

import { cn } from '@/lib/utils'

const TAB_ICONS = {
  compass: Compass,
  calendar: CalendarDays,
  inbox: Inbox,
  user: UserRound
}

export type TabItem = {
  href: string
  label: string
  icon: keyof typeof TAB_ICONS
}

type BottomTabBarProps = {
  label: string
  items: TabItem[]
}

export function BottomTabBar({ label, items }: BottomTabBarProps) {
  const pathname = usePathname()

  return (
    <nav aria-label={label} className="sticky bottom-0 z-10 border-t bg-card px-2 pt-2 pb-3.5">
      <ul className="mx-auto flex max-w-2xl">
        {items.map(({ href, label: itemLabel, icon }) => {
          const Icon = TAB_ICONS[icon]
          const active = pathname.startsWith(href)
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center gap-0.5 rounded-lg py-1.5 text-xs font-medium text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                  active && 'font-semibold text-primary'
                )}
              >
                <Icon className="size-6" />
                {itemLabel}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
