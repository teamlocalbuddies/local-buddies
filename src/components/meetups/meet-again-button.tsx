import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function MeetAgainButton({
  localGuideId,
  size = 'sm',
  className
}: {
  localGuideId: string
  size?: 'sm' | 'lg'
  className?: string
}) {
  return (
    <Button
      asChild
      variant={size === 'lg' ? 'cta' : 'outline'}
      size={size === 'lg' ? 'xl' : 'default'}
      className={cn(
        size === 'sm' && 'h-9 border-2 border-primary px-3 font-semibold text-primary',
        className
      )}
    >
      <Link href={`/traveler/discover/${localGuideId}`}>Meet again</Link>
    </Button>
  )
}
