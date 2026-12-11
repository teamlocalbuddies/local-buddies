import type { Metadata } from 'next'
import Link from 'next/link'

import { Button } from '@/components/ui/button'

export const metadata: Metadata = { title: 'Not authorized · Local Buddies' }

// Where requireAdmin() sends logged-in users who aren't admins.
export default function NotAuthorizedPage() {
  return (
    <div className="mx-auto grid w-full max-w-md flex-1 content-center justify-items-center gap-3 px-4 py-12 text-center">
      <h1 className="text-2xl font-bold">You don&apos;t have access to this page</h1>
      <p className="text-base text-secondary-text">This page is only for Local Buddies admins.</p>
      <Button asChild variant="cta" size="xl" className="mt-3 w-full">
        <Link href="/">Go to the home page</Link>
      </Button>
    </div>
  )
}
