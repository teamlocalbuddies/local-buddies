import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { LoginForm } from '@/components/auth/login-form'
import { FlowFrame, FlowScreen } from '@/components/layout/flow-screen'
import { getHomePath } from '@/lib/mode'
import { getSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Admin log in · Local Buddies' }

// A-00 Admin log in
// Same login as everyone else: after logging in, getHomePath() sends admins to /admin.
export default async function AdminLoginPage() {
  const session = await getSession()
  if (session) redirect(await getHomePath(session.user.id))

  return (
    <FlowFrame>
      <FlowScreen title="Admin log in">
        <LoginForm passwordReset={false} />
      </FlowScreen>
    </FlowFrame>
  )
}
