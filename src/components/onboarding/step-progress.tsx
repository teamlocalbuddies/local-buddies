import { cn } from '@/lib/utils'

export function StepProgress({ step }: { step: number }) {
  return (
    <div
      role="progressbar"
      aria-label="Profile setup"
      aria-valuemin={0}
      aria-valuemax={3}
      aria-valuenow={step}
      className="flex gap-1.5"
    >
      {[1, 2, 3].map((value) => (
        <span
          key={value}
          className={cn('h-1.5 flex-1 rounded-full bg-border', value <= step && 'bg-primary')}
        />
      ))}
    </div>
  )
}
