import type { Metadata } from 'next'

import { AuthScreen } from '@/components/auth/auth-screen'
import { ForgotPasswordForm } from '@/components/auth/forgot-password-form'

export const metadata: Metadata = { title: 'Forgot password · Local Buddies' }

export default function ForgotPasswordPage() {
  return (
    <AuthScreen title="Forgot password" backHref="/login">
      <ForgotPasswordForm />
    </AuthScreen>
  )
}
