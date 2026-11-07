import Link from 'next/link'

import { LogoutButton } from '@/components/auth/logout-button'

type ModeNavProps = {
  links: { href: string; label: string }[]
}

// Temporary top navigation for the traveler and local screens, so every page is reachable while
// we build them. The frontend team will replace it with the bottom tab bar from Figma.
export function ModeNav({ links }: ModeNavProps) {
  return (
    <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 py-3 text-sm font-semibold">
      {links.map((link) => (
        <Link key={link.href} href={link.href} className="hover:underline">
          {link.label}
        </Link>
      ))}
      <Link href="/onboarding/mode" className="ml-auto text-muted-foreground hover:underline">
        Switch mode
      </Link>
      <span>
        <LogoutButton />
      </span>
    </nav>
  )
}
