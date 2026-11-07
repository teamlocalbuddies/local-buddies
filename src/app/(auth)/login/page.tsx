import type { Metadata } from 'next'

import { DemoAccounts } from '@/components/auth/demo-accounts'
import { LoginForm } from '@/components/auth/login-form'
import { FlowScreen } from '@/components/layout/flow-screen'
import { passwordResetDoneSchema } from '@/lib/validations/auth'

export const metadata: Metadata = { title: 'Log in · Local Buddies' }

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  // ?reset=1 is added by resetPasswordAction after a successful password reset.
  const { reset } = await searchParams
  const passwordReset = passwordResetDoneSchema.safeParse({ reset }).success

  return (
    <FlowScreen title="Log in" backHref="/">
      <LoginForm passwordReset={passwordReset} />
      <DemoAccounts />
    </FlowScreen>
  )
}
