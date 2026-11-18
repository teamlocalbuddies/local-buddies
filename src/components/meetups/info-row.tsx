import type { LucideIcon } from 'lucide-react'

export function InfoRow({
  icon: Icon,
  muted,
  children
}: {
  icon: LucideIcon
  muted?: boolean
  children: React.ReactNode
}) {
  return (
    <p className="flex items-start gap-2.5">
      <Icon aria-hidden className="mt-px size-4.5 shrink-0 text-secondary-text" />
      <span className={muted ? 'text-secondary-text' : undefined}>{children}</span>
    </p>
  )
}
