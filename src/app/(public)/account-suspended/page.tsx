import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { getSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Account suspended · Local Buddies' }

// Where requireSession() sends suspended users. It uses getSession() (not requireSession()),
// otherwise it would redirect to itself.
export default async function AccountSuspendedPage() {
  const session = await getSession()
  if (!session) redirect('/login')
  if (session.user.status !== 'SUSPENDED') redirect('/')

  return (
    <div className="grid max-w-md gap-4">
      <h1 className="text-2xl font-bold">Your account is suspended</h1>
      <p className="text-base">
        An admin has suspended your account, so you can&apos;t use Local Buddies right now. If you
        think this is a mistake, please contact us.
      </p>
    </div>
  )
}
