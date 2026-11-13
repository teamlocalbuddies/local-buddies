import Link from 'next/link'

import { LogoutButton } from '@/components/auth/logout-button'
import type { Mode } from '@/lib/constants/modes'
import { getSession } from '@/lib/session'
import { switchModeAction } from '@/server/actions/onboarding'

type ModeNavProps = {
  links: { href: string; label: string }[]
  // The mode the "Switch mode" button goes to (the other one).
  switchTo: Mode
}

// Temporary top navigation for the traveler and local screens, so every page is reachable while
// we build them. The frontend team will replace it with the bottom tab bar from Figma.
export async function ModeNav({ links, switchTo }: ModeNavProps) {
  // Only a shortcut: /admin itself is protected by requireAdmin().
  const session = await getSession()
  const isAdmin = session?.user.role === 'ADMIN'

  return (
    <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 py-3 text-sm font-semibold">
      {links.map((link) => (
        <Link key={link.href} href={link.href} className="hover:underline">
          {link.label}
        </Link>
      ))}
      <form action={switchModeAction.bind(null, switchTo)} className="ml-auto">
        <button type="submit" className="text-muted-foreground hover:underline">
          {switchTo === 'local' ? 'Switch to Local' : 'Switch to Traveler'}
        </button>
      </form>
      {isAdmin ? (
        <Link
          href="/admin"
          className="rounded-md border px-2 py-1 text-xs font-semibold hover:bg-muted"
        >
          Admin
        </Link>
      ) : null}
      <span>
        <LogoutButton />
      </span>
    </nav>
  )
}
