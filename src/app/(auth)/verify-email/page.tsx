import type { Metadata } from 'next'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ResendVerificationForm } from '@/components/auth/resend-verification-form'

export const metadata: Metadata = { title: 'Verify your email · Local Buddies' }

// Users land here in three situations:
// - right after sign up (?sent=1): "check your inbox"
// - after clicking an expired/invalid verification link (?error=...)
// - after clicking a valid link: Better Auth logs them in, so the (auth) layout
//   immediately redirects them to /users and this page never shows.
export default async function VerifyEmailPage({ searchParams }: PageProps<'/verify-email'>) {
  const { sent, error } = await searchParams

  const title = error ? 'Link expired or invalid' : 'Check your inbox'
  const description = error
    ? 'That verification link no longer works. Enter your email to get a new one.'
    : sent
      ? 'We sent you a link to verify your email. Click it to finish creating your account.'
      : 'Enter your email and we will send you a new verification link.'

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {sent && !error ? (
          <p className="text-sm text-muted-foreground">Didn&apos;t get it? Send another one:</p>
        ) : null}
        <ResendVerificationForm />
        <p className="text-center text-sm text-muted-foreground">
          Already verified?{' '}
          <Link href="/login" className="text-foreground underline underline-offset-4">
            Log in
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}
