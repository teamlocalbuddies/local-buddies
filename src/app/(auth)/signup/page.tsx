import type { Metadata } from 'next'

import { SignUpForm } from '@/components/auth/signup-form'
import { FlowScreen } from '@/components/layout/flow-screen'

export const metadata: Metadata = { title: 'Sign up · Local Buddies' }

export default function SignUpPage() {
  return (
    <FlowScreen title="Create account" backHref="/">
      <SignUpForm />
    </FlowScreen>
  )
}
