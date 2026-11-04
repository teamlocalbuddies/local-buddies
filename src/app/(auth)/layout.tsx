import { redirect } from 'next/navigation'

import { getSession } from '@/lib/session'

export default async function AuthLayout({ children }: LayoutProps<'/'>) {
  const session = await getSession()
  if (session) redirect('/onboarding/mode')

  return (
    <div className="flex flex-1 flex-col sm:items-center sm:justify-center sm:px-4 sm:py-12">
      <div className="flex w-full flex-1 flex-col sm:max-w-md sm:flex-none">{children}</div>
    </div>
  )
}
