import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

import { cn } from '@/lib/utils'

type AuthScreenProps = {
  title?: string
  backHref?: string
  children: React.ReactNode
}

export function AuthScreen({ title, backHref, children }: AuthScreenProps) {
  return (
    <div className="flex flex-1 flex-col">
      {title ? (
        <header className="flex items-center gap-2 border-b bg-card px-3 py-2.5 sm:border-0 sm:bg-transparent">
          {backHref ? (
            <Link href={backHref} aria-label="Back" className="text-primary">
              <ChevronLeft className="size-6" />
            </Link>
          ) : null}
          <p className="text-base font-semibold">{title}</p>
        </header>
      ) : null}
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  )
}

type AuthBodyProps = React.ComponentProps<'div'> & {
  heading?: string
}

export function AuthBody({ heading, className, children, ...props }: AuthBodyProps) {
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

export function AuthFooter({ className, children, ...props }: React.ComponentProps<'div'>) {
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
