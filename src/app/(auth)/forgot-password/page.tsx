import type { Metadata } from 'next'

import { ForgotPasswordForm } from '@/components/auth/forgot-password-form'
import { FlowScreen } from '@/components/layout/flow-screen'

export const metadata: Metadata = { title: 'Forgot password · Local Buddies' }

export default function ForgotPasswordPage() {
  return (
    <FlowScreen title="Forgot password" backHref="/login">
      <ForgotPasswordForm />
    </FlowScreen>
  )
}
