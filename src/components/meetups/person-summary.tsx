import { BadgeCheck } from 'lucide-react'

import { DesignImage } from '@/components/onboarding/design-image'
import { cn } from '@/lib/utils'

type PersonSummaryProps = {
  name: string
  character: string
  subtitle: string
  aside?: React.ReactNode
  size?: 'md' | 'sm'
  className?: string
}

export function PersonSummary({
  name,
  character,
  subtitle,
  aside,
  size = 'md',
  className
}: PersonSummaryProps) {
  return (
    <div
      className={cn('flex min-w-0 items-center', size === 'md' ? 'gap-3' : 'gap-2.5', className)}
    >
      <DesignImage name={character} size={size === 'md' ? 48 : 32} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-lg font-semibold">{name}</span>
          <BadgeCheck
            aria-label="Verified"
            className={cn(
              'shrink-0 fill-trust-verified text-card',
              size === 'md' ? 'size-4' : 'size-3.5'
            )}
          />
          {aside ? <span className="ml-auto">{aside}</span> : null}
        </div>
        <span
          className={cn(
            'truncate text-xs font-medium',
            size === 'md' ? 'text-secondary-text' : 'text-muted-foreground'
          )}
        >
          {subtitle}
        </span>
      </div>
    </div>
  )
}
