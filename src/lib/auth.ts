import 'server-only'
import { betterAuth } from 'better-auth'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { nextCookies } from 'better-auth/next-js'
import { prisma } from '@/lib/prisma'
import { PASSWORD_MIN_LENGTH } from '@/lib/validations/auth'

// Server-side Better Auth instance. Docs: https://www.better-auth.com/docs
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: 'postgresql' }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: PASSWORD_MIN_LENGTH
    // TODO: once React Email + Mailtrap/Resend are set up, enable
    // `requireEmailVerification` and add `sendResetPassword`.
  },
  // Must be the last plugin: lets server actions set auth cookies.
  plugins: [nextCookies()]
})

export type Session = typeof auth.$Infer.Session
