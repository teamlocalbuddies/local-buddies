import type { Metadata } from 'next'
import Link from 'next/link'

import { AuthBody, AuthFooter, AuthScreen } from '@/components/auth/auth-screen'
import { ResetPasswordForm } from '@/components/auth/reset-password-form'
import { Button } from '@/components/ui/button'
import { resetPasswordTokenSchema } from '@/lib/validations/auth'

export const metadata: Metadata = { title: 'Reset password · Local Buddies' }

// The link in the reset email goes to Better Auth first, which checks the token and sends
// the user here with either ?token=... (valid) or ?error=INVALID_TOKEN (expired/invalid).
export default async function ResetPasswordPage({ searchParams }: PageProps<'/reset-password'>) {
  const { token, error } = await searchParams
  const parsedToken = resetPasswordTokenSchema.safeParse({ token })

  if (error || !parsedToken.success) {
    return (
      <AuthScreen title="Reset password" backHref="/login">
        <AuthBody heading="Link expired or invalid">
          <p className="text-base text-secondary-text">
            That password reset link no longer works. Reset links expire after 1 hour and can only
            be used once.
          </p>
        </AuthBody>
        <AuthFooter>
          <Button asChild variant="cta" size="xl">
            <Link href="/forgot-password">Request a new link</Link>
          </Button>
        </AuthFooter>
      </AuthScreen>
    )
  }

  return (
    <AuthScreen title="Reset password" backHref="/login">
      <ResetPasswordForm token={parsedToken.data.token} />
    </AuthScreen>
  )
}
