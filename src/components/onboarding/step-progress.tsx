import { cn } from '@/lib/utils'

export function StepProgress({ step, total }: { step: number; total: number }) {
  return (
    <div
      role="progressbar"
      aria-label="Profile setup"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={step}
      className="flex gap-1.5"
    >
      {Array.from({ length: total }, (_, index) => index + 1).map((value) => (
        <span
          key={value}
          className={cn('h-1.5 flex-1 rounded-full bg-border', value <= step && 'bg-primary')}
        />
      ))}
    </div>
  )
}
