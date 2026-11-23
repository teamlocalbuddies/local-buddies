'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowUpRight, ShieldCheck } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { logoutAction } from '@/server/actions/auth'

type AdminNavProps = {
  name: string
  pendingReviews: number
}

const ADMIN_LINKS = [
  { href: '/admin/id-reviews', label: 'ID reviews', image: 'reviews' },
  { href: '/admin/users', label: 'Users', image: 'users' }
] as const

export function AdminNav({ name, pendingReviews }: AdminNavProps) {
  const pathname = usePathname()

  return (
    <aside className="sticky top-0 flex h-dvh flex-col overflow-y-auto border-r bg-sidebar px-4 py-6">
      <Link
        href="/admin/users"
        aria-label="Local Buddies admin home"
        className="flex items-center gap-2.5 rounded-lg px-2 pb-5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Image src="/images/admin/logo.svg" alt="" width={32} height={32} />
        <span className="grid">
          <span className="text-lg font-semibold text-primary">Local Buddies</span>
          <span className="text-xs font-medium text-muted-foreground">Admin</span>
        </span>
      </Link>

      <nav aria-label="Admin navigation" className="mt-1.5 grid gap-1.5">
        {ADMIN_LINKS.map((link) => {
          const active = pathname === link.href || pathname.startsWith(`${link.href}/`)
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2.5 text-base font-normal text-secondary-text outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-ring',
                active && 'bg-sidebar-accent font-semibold text-sidebar-accent-foreground'
              )}
            >
              <Image
                src={`/images/admin/${link.image}${active ? '-active' : ''}.svg`}
                alt=""
                width={20}
                height={20}
              />
              <span className="flex-1">{link.label}</span>
              {link.href === '/admin/id-reviews' ? (
                <span className="rounded-full bg-cta px-2 py-0.5 text-xs font-medium text-cta-foreground">
                  <span className="sr-only">Pending: </span>
                  {pendingReviews}
                </span>
              ) : null}
            </Link>
          )
        })}
        {/* Not in Figma, but admins need it to grant or remove admin access. */}
        <div className="mt-4 grid gap-1.5 border-t pt-4">
          {[{ href: '/admin/admins', label: 'Admins', icon: ShieldCheck }].map(
            ({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? 'page' : undefined}
                className={cn(
                  'flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2.5 text-base font-normal text-secondary-text outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-ring',
                  pathname === href &&
                    'bg-sidebar-accent font-semibold text-sidebar-accent-foreground'
                )}
              >
                <Icon aria-hidden className="size-5" />
                {label}
              </Link>
            )
          )}
        </div>
      </nav>

      <div className="mt-auto pt-6">
        <Link
          href="/traveler/discover"
          className="mb-3 flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-secondary-text outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-ring"
        >
          User mode
          <ArrowUpRight aria-hidden className="size-4" />
        </Link>
        <div className="flex items-center gap-2.5 px-2 py-3">
          <Image src="/images/admin/avatar-placeholder.svg" alt="" width={32} height={32} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-semibold" title={name}>
              {name}
            </p>
            <p className="text-xs font-medium text-muted-foreground">Admin</p>
          </div>
          <form action={logoutAction}>
            <Button type="submit" variant="ghost" size="icon" aria-label="Log out" title="Log out">
              <Image src="/images/admin/log-out.svg" alt="" width={18} height={18} />
            </Button>
          </form>
        </div>
      </div>
    </aside>
  )
}
