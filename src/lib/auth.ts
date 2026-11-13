import 'server-only'
import { betterAuth } from 'better-auth'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { nextCookies } from 'better-auth/next-js'
import ResetPasswordEmail from '@/emails/reset-password'
import VerifyEmail from '@/emails/verify-email'
import { sendEmail } from '@/lib/email'
import { prisma } from '@/lib/prisma'
import { PASSWORD_MIN_LENGTH } from '@/lib/validations/auth'

// Where the verification link sends the user (see src/app/(auth)/verify-email/page.tsx).
export const VERIFY_EMAIL_CALLBACK_URL = '/verify-email'
// Where the reset link sends the user (see src/app/(auth)/reset-password/page.tsx).
export const RESET_PASSWORD_CALLBACK_URL = '/reset-password'

// Server-side Better Auth instance. Docs: https://www.better-auth.com/docs
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: 'postgresql' }),
  // Our extra columns on the `user` table, so they show up on `session.user`
  // (e.g. `session.user.role === 'ADMIN'`). `input: false` means users can never set them
  // through sign up or profile updates — only our own server code can change them.
  user: {
    additionalFields: {
      role: { type: ['USER', 'ADMIN'], defaultValue: 'USER', input: false },
      localGuideStatus: {
        type: ['NONE', 'PENDING', 'APPROVED', 'REJECTED'],
        defaultValue: 'NONE',
        input: false
      },
      status: { type: ['ACTIVE', 'SUSPENDED'], defaultValue: 'ACTIVE', input: false }
    }
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: PASSWORD_MIN_LENGTH,
    // Users can't log in until they click the link in the verification email.
    requireEmailVerification: true,
    // Password reset. Docs: https://www.better-auth.com/docs/authentication/email-password#request-password-reset
    // The reset token is stored in the `verification` table until it's used or expires.
    resetPasswordTokenExpiresIn: 60 * 60, // link is valid for 1 hour
    revokeSessionsOnPasswordReset: true, // log the user out everywhere after a reset
    sendResetPassword: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: 'Reset your Local Buddies password',
        react: ResetPasswordEmail({ name: user.name, url })
      })
    }
  },
  // Docs: https://www.better-auth.com/docs/concepts/email#email-verification
  emailVerification: {
    sendOnSignUp: true, // email the link right after sign up
    sendOnSignIn: true, // unverified user tries to log in → email a fresh link
    autoSignInAfterVerification: true, // clicking the link also logs the user in
    expiresIn: 60 * 60, // link is valid for 1 hour
    sendVerificationEmail: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: 'Verify your email for Local Buddies',
        react: VerifyEmail({ name: user.name, url })
      })
    }
  },
  // Must be the last plugin: lets server actions set auth cookies.
  plugins: [nextCookies()]
})

export type Session = typeof auth.$Infer.Session
