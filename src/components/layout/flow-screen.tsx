import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

import { cn } from '@/lib/utils'

export function FlowFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col sm:items-center sm:justify-center sm:px-4 sm:py-12">
      <div className="flex w-full flex-1 flex-col sm:max-w-md sm:flex-none">{children}</div>
    </div>
  )
}

type FlowScreenProps = {
  title?: string
  titleClassName?: string
  backHref?: string
  onBack?: () => void
  headerAside?: React.ReactNode
  children: React.ReactNode
}

export function FlowScreen({
  title,
  titleClassName,
  backHref,
  onBack,
  headerAside,
  children
}: FlowScreenProps) {
  return (
    <div className="flex flex-1 flex-col">
      {title ? (
        <header className="flex items-center gap-2 border-b bg-card px-3 py-2.5 sm:border-0 sm:bg-transparent">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label="Back"
              className="rounded text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <ChevronLeft className="size-6" />
            </button>
          ) : backHref ? (
            <Link href={backHref} aria-label="Back" className="text-primary">
              <ChevronLeft className="size-6" />
            </Link>
          ) : null}
          <p className={cn('flex-1 text-base font-semibold', titleClassName)}>{title}</p>
          {headerAside}
        </header>
      ) : null}
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  )
}

type FlowBodyProps = React.ComponentProps<'div'> & {
  heading?: string
}

export function FlowBody({ heading, className, children, ...props }: FlowBodyProps) {
  return (
    <div
      className={cn('flex flex-1 flex-col justify-center gap-4 px-4 py-6', className)}
      {...props}
    >
      {heading ? <h1 className="text-2xl font-bold">{heading}</h1> : null}
      {children}
    </div>
  )
}

export function FlowActions({ className, children, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'sticky bottom-0 flex flex-col gap-2.5 border-t bg-card px-4 pt-3 pb-4 sm:static sm:border-0 sm:bg-transparent',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
