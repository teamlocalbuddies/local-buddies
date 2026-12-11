import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { Button } from '@/components/ui/button'
import { getSession } from '@/lib/session'
import { logoutAction } from '@/server/actions/auth'

export const metadata: Metadata = { title: 'Account suspended · Local Buddies' }

// Where requireSession() sends suspended users. It uses getSession() (not requireSession()),
// otherwise it would redirect to itself.
export default async function AccountSuspendedPage() {
  const session = await getSession()
  if (!session) redirect('/login')
  if (session.user.status !== 'SUSPENDED') redirect('/')

  return (
    <div className="mx-auto grid w-full max-w-md flex-1 content-center justify-items-center gap-3 px-4 py-12 text-center">
      <h1 className="text-2xl font-bold">Your account is suspended</h1>
      <p className="text-base text-secondary-text">
        An admin has suspended your account, so you can&apos;t use Local Buddies right now. If you
        think this is a mistake, please contact us.
      </p>
      <form action={logoutAction} className="mt-3 w-full">
        <Button type="submit" variant="cta" size="xl" className="w-full">
          Go to the home page
        </Button>
      </form>
    </div>
  )
}
