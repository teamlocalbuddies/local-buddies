import Link from 'next/link'

import { LogoutButton } from '@/components/auth/logout-button'

const ADMIN_LINKS = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/id-reviews', label: 'ID reviews' },
  { href: '/admin/users', label: 'Users' },
  { href: '/admin/admins', label: 'Admins' }
]

// Temporary top navigation for the admin screens. The frontend team will replace it with the
// sidebar from Figma.
export function AdminNav() {
  return (
    <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 py-3 text-sm font-semibold">
      <span className="text-muted-foreground">Admin</span>
      {ADMIN_LINKS.map((link) => (
        <Link key={link.href} href={link.href} className="hover:underline">
          {link.label}
        </Link>
      ))}
      <Link href="/traveler/discover" className="ml-auto text-muted-foreground hover:underline">
        User mode
      </Link>
      <span className="">
        <LogoutButton />
      </span>
    </nav>
  )
}
