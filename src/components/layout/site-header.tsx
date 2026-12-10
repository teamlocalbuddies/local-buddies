import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { LogoutButton } from '@/components/auth/logout-button'
import { getHomePath } from '@/lib/mode'
import { getSession } from '@/lib/session'

export async function SiteHeader({
  variant = 'default'
}: { variant?: 'default' | 'landing' } = {}) {
  const session = await getSession()

  if (variant === 'landing') {
    const homePath = session ? await getHomePath(session.user.id) : null

    return (
      <header className="border-b bg-card">
        <a
          href="#landing-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-card focus:p-3 focus:text-primary"
        >
          Skip to content
        </a>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-8">
          <Link
            href="/"
            aria-label="Local Buddies home"
            className="flex items-center gap-2 rounded-lg text-xl font-bold text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Image src="/images/landing/logo.svg" width={32} height={32} alt="" />
            Local Buddies
          </Link>
          <nav aria-label="Account">
            <Button
              asChild
              variant="outline"
              className="h-auto rounded-lg border-[1.5px] border-primary bg-card px-3.5 py-2 text-sm font-semibold text-primary hover:bg-primary-subtle"
            >
              {homePath ? <Link href={homePath}>Open app</Link> : <Link href="/login">Log in</Link>}
            </Button>
          </nav>
        </div>
      </header>
    )
  }

  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="font-semibold">
          Local Buddies
        </Link>
        <nav className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link href="/about">About</Link>
          </Button>
          {session ? (
            <>
              <span className="hidden text-sm text-muted-foreground sm:inline">
                {session.user.name}
              </span>
              <LogoutButton />
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Log in</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/signup">Sign up</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
