import { redirect } from 'next/navigation'

import { FlowFrame } from '@/components/layout/flow-screen'
import { getHomePath } from '@/lib/mode'
import { getSession } from '@/lib/session'

export default async function AuthLayout({ children }: LayoutProps<'/'>) {
  const session = await getSession()
  if (session) redirect(await getHomePath(session.user.id))

  return <FlowFrame>{children}</FlowFrame>
}
