'use client'

import { useTransition } from 'react'
import { Compass, House } from 'lucide-react'

import type { Mode } from '@/lib/constants/modes'
import { cn } from '@/lib/utils'
import { switchModeOnProfileAction } from '@/server/actions/onboarding'

const OPTIONS = [
  { mode: 'traveler', label: 'Traveler', icon: Compass },
  { mode: 'local', label: 'Local', icon: House }
] as const

// T-24 / L-17: Traveler | Local switch. Choosing the other mode opens its profile.
export function ModeToggle({ current }: { current: Mode }) {
  const [pending, startTransition] = useTransition()

  return (
    <div role="group" aria-label="Mode" className="grid grid-cols-2 gap-1 rounded-xl bg-border p-1">
      {OPTIONS.map(({ mode, label, icon: Icon }) => (
        <button
          key={mode}
          type="button"
          onClick={() => startTransition(() => switchModeOnProfileAction(mode))}
          disabled={pending || mode === current}
          aria-pressed={mode === current}
          className={cn(
            'flex h-9 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold text-secondary-text outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
            mode === current && 'bg-card text-primary'
          )}
        >
          <Icon aria-hidden className="size-4" />
          {label}
        </button>
      ))}
    </div>
  )
}
