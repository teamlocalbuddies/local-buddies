import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'

// Shared layout for /login and /signup. Logged-in users are sent to /users.
export default async function AuthLayout({ children }: LayoutProps<'/'>) {
  const session = await getSession()
  if (session) redirect('/users')

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">{children}</div>
    </div>
  )
}
