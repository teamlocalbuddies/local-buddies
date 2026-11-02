import { redirect } from 'next/navigation'
import { SiteHeader } from '@/components/layout/site-header'
import { getSession } from '@/lib/session'

export default async function AuthLayout({ children }: LayoutProps<'/'>) {
  const session = await getSession()
  if (session) redirect('/users')

  return (
    <>
      <SiteHeader />
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </>
  )
}
