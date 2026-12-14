import { Check, MapPin, ShieldCheck, Sparkles } from 'lucide-react'

import { cn } from '@/lib/utils'

const STEPS = [
  {
    icon: MapPin,
    title: 'Add your city',
    description: 'Travelers find local guides by city.'
  },
  {
    icon: Sparkles,
    title: 'Add your specialty',
    description: 'Tell travelers what you can show them.'
  },
  {
    icon: ShieldCheck,
    title: 'Verify your ID',
    description: 'Send your ID details for review.'
  }
]

export function VerifyIdSteps({ current }: { current: 1 | 2 | 3 }) {
  return (
    <ol className="grid gap-3">
      {STEPS.map(({ icon: Icon, title, description }, index) => {
        const step = index + 1
        const isCurrent = step === current
        const isDone = step < current

        return (
          <li
            key={title}
            aria-current={isCurrent ? 'step' : undefined}
            className={cn(
              'flex items-start gap-3 rounded-2xl border bg-card p-4',
              isCurrent ? 'border-primary' : !isDone && 'opacity-60'
            )}
          >
            <span
              className={cn(
                'flex size-10 shrink-0 items-center justify-center rounded-full [&_svg]:size-5',
                isCurrent
                  ? 'bg-primary text-primary-foreground'
                  : isDone
                    ? 'bg-primary-subtle text-primary'
                    : 'bg-muted text-muted-foreground'
              )}
            >
              {isDone ? <Check aria-hidden /> : <Icon aria-hidden />}
            </span>
            <div className="grid gap-0.5">
              <p className="text-xs font-medium text-secondary-text">
                Step {step}
                {isCurrent ? ' · You are here' : isDone ? ' · Done' : null}
              </p>
              <p className="text-base font-semibold">{title}</p>
              <p className="text-sm text-secondary-text">{description}</p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
