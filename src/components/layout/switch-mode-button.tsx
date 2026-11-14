'use client'

import { useActionState } from 'react'
import { ArrowLeftRight } from 'lucide-react'

import { Spinner } from '@/components/ui/spinner'
import type { Mode } from '@/lib/constants/modes'
import { chooseModeAction } from '@/server/actions/onboarding'

const LABELS: Record<Mode, string> = {
  traveler: 'Switch to Traveler',
  local: 'Switch to Local'
}

export function SwitchModeButton({ to }: { to: Mode }) {
  const [, formAction, pending] = useActionState(chooseModeAction, {})

  return (
    <form action={formAction}>
      <input type="hidden" name="mode" value={to} />
      <button
        type="submit"
        disabled={pending}
        className="flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
      >
        {LABELS[to]}
        {pending ? <Spinner className="size-3.5" /> : <ArrowLeftRight className="size-3.5" />}
      </button>
    </form>
  )
}
