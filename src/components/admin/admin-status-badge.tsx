import type { LocalGuideStatus, UserStatus } from '@/generated/prisma/client'
import { LOCAL_GUIDE_STATUS_LABELS, USER_STATUS_LABELS } from '@/lib/constants/user-statuses'
import { cn } from '@/lib/utils'

export function AdminStatusBadge({ status }: { status: LocalGuideStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        status === 'NONE' && 'border bg-card text-secondary-text',
        status === 'PENDING' && 'bg-status-warning text-cta-foreground',
        status === 'APPROVED' && 'bg-status-success text-primary-foreground',
        status === 'REJECTED' && 'bg-destructive text-primary-foreground'
      )}
    >
      {LOCAL_GUIDE_STATUS_LABELS[status]}
    </span>
  )
}

export function AdminAccountBadge({ status }: { status: UserStatus }) {
  return (
    <span
      className={cn(
        'inline-flex rounded-full px-2 py-0.5 text-xs font-medium text-primary-foreground',
        status === 'ACTIVE' ? 'bg-status-success' : 'bg-destructive'
      )}
    >
      {USER_STATUS_LABELS[status]}
    </span>
  )
}
