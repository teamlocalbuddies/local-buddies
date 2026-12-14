'use client'

import { Label } from '@/components/ui/label'
import { getSpecialtyPlaceholder } from '@/lib/constants/specialty-placeholders'
import { cn } from '@/lib/utils'
import { SPECIALTY_MAX_LENGTH } from '@/lib/validations/profile'

type SpecialtyFieldProps = {
  value: string
  onChange: (value: string) => void
  locationName?: string | null
  error?: string
  className?: string
}

export function SpecialtyField({
  value,
  onChange,
  locationName,
  error,
  className
}: SpecialtyFieldProps) {
  return (
    <div className={cn('grid gap-1.5', className)}>
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor="specialty" className="text-sm font-semibold">
          What can you show travelers?
        </Label>
        <span id="specialty-count" className="text-xs font-medium text-muted-foreground">
          {value.length} / {SPECIALTY_MAX_LENGTH}
        </span>
      </div>
      <textarea
        id="specialty"
        name="specialty"
        value={value}
        maxLength={SPECIALTY_MAX_LENGTH}
        onChange={(event) => onChange(event.target.value)}
        placeholder={getSpecialtyPlaceholder(locationName)}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error
            ? 'specialty-hint specialty-count specialty-error'
            : 'specialty-hint specialty-count'
        }
        className="h-28 min-h-28 w-full resize-y rounded-xl border border-border-strong bg-card px-3.5 py-3 text-base placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none aria-invalid:border-destructive"
      />
      <p id="specialty-hint" className="text-sm text-muted-foreground">
        In English, 1–2 sentences about the places and experiences you can guide. Local Buddy uses
        it to suggest you to travelers.
      </p>
      {error ? (
        <p id="specialty-error" role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}
