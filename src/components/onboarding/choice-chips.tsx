import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

type ChoiceChipsProps<T extends string> = {
  label: string
  options: readonly { value: T; label: string }[]
  selected: T[]
  onChange: (values: T[]) => void
  max?: number
}

export function ChoiceChips<T extends string>({
  label,
  options,
  selected,
  onChange,
  max
}: ChoiceChipsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(({ value, label }) => {
        const checked = selected.includes(value)
        return (
          <button
            type="button"
            key={value}
            aria-pressed={checked}
            disabled={!checked && max !== undefined && selected.length >= max}
            onClick={() =>
              onChange(checked ? selected.filter((item) => item !== value) : [...selected, value])
            }
            className={cn(
              'inline-flex min-h-9.5 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-sm font-semibold text-secondary-text outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50',
              checked && 'border-primary bg-primary text-primary-foreground'
            )}
          >
            {checked ? <Check className="size-4" /> : null}
            {label}
          </button>
        )
      })}
    </div>
  )
}
