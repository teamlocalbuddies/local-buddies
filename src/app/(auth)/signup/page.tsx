import type { Metadata } from 'next'

import { AuthScreen } from '@/components/auth/auth-screen'
import { SignUpForm } from '@/components/auth/signup-form'

export const metadata: Metadata = { title: 'Sign up · Local Buddies' }

export default function SignUpPage() {
  return (
    <AuthScreen title="Create account" backHref="/">
      <SignUpForm />
    </AuthScreen>
  )
}
