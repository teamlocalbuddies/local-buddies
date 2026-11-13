import type { Metadata } from 'next'
import Image from 'next/image'

import { ResendVerificationForm } from '@/components/auth/resend-verification-form'
import { FlowScreen } from '@/components/layout/flow-screen'
import { emailSchema } from '@/lib/validations/auth'

export const metadata: Metadata = { title: 'Verify your email · Local Buddies' }

// Users land here in three situations:
// - right after sign up (?email=...): "check your email"
// - after clicking an expired/invalid verification link (?error=...)
// - after clicking a valid link: Better Auth logs them in, so the (auth) layout
//   immediately redirects them to /onboarding/mode and this page never shows.
export default async function VerifyEmailPage({ searchParams }: PageProps<'/verify-email'>) {
  const { email, error } = await searchParams
  const parsedEmail = emailSchema.safeParse({ email })
  const sentTo = !error && parsedEmail.success ? parsedEmail.data.email : undefined

  return (
    <FlowScreen>
      <ResendVerificationForm email={sentTo}>
        <div className="flex size-44 items-center justify-center rounded-full bg-cta-subtle">
          <Image src="/illustrations/mascot-placeholder.svg" alt="" width={130} height={130} />
        </div>
        <h1 className="text-3xl font-extrabold">
          {sentTo ? 'Check your email' : error ? 'Link expired or invalid' : 'Verify your email'}
        </h1>
        <p className="text-base text-secondary-text">
          {sentTo ? (
            <>
              Open the link we sent to <span className="font-semibold">{sentTo}</span>. You need to
              verify your email before using Local Buddies.
            </>
          ) : error ? (
            'That verification link no longer works. Enter your email to get a new one.'
          ) : (
            'Enter your email and we will send you a new verification link.'
          )}
        </p>
        {/* Dev only: locally, emails go to Mailpit (npm run db:up) instead of real inboxes. */}
        {process.env.NODE_ENV === 'development' ? (
          <a
            href="http://localhost:8025"
            target="_blank"
            rel="noreferrer"
            className="rounded-md border border-dashed px-3 py-2 text-sm font-semibold underline underline-offset-4"
          >
            Dev only: open the local inbox (Mailpit)
          </a>
        ) : null}
      </ResendVerificationForm>
    </FlowScreen>
  )
}
