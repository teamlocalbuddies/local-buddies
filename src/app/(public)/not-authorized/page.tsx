import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Not authorized · Local Buddies' }

// Where requireAdmin() sends logged-in users who aren't admins.
export default function NotAuthorizedPage() {
  return (
    <div className="grid max-w-md gap-4">
      <h1 className="text-2xl font-bold">You don&apos;t have access to this page</h1>
      <p className="text-base">This page is only for Local Buddies admins.</p>
      <Link href="/" className="text-sm font-semibold underline underline-offset-4">
        Go to the home page
      </Link>
    </div>
  )
}
