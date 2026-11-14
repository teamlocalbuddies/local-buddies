'use server'

// Auth Server Actions. These are public on purpose (the user isn't logged in yet).
// Any other action that needs a logged-in user must start with `await requireSession()`.

import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { APIError } from 'better-auth/api'
import { z } from 'zod'

import { auth, RESET_PASSWORD_CALLBACK_URL, VERIFY_EMAIL_CALLBACK_URL } from '@/lib/auth'
import { COOKIE_NAMES } from '@/lib/constants/cookies'
import { getHomePath } from '@/lib/mode'
import {
  emailSchema,
  loginSchema,
  resetPasswordSchema,
  signUpSchema,
  type ResetPasswordInput,
  type SignUpInput
} from '@/lib/validations/auth'

type AuthFieldName = keyof SignUpInput | keyof ResetPasswordInput

export type AuthFormState = {
  error?: string
  message?: string
  fieldErrors?: Partial<Record<AuthFieldName, string[]>>
  values?: { name?: string; email?: string; ageConfirmed?: boolean; termsAccepted?: boolean }
}

export async function signUpAction(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const raw = Object.fromEntries(formData)
  const parsed = signUpSchema.safeParse(raw)
  const values = {
    name: String(raw.name ?? ''),
    email: String(raw.email ?? ''),
    ageConfirmed: raw.ageConfirmed === 'on',
    termsAccepted: raw.termsAccepted === 'on'
  }

  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values }
  }

  const { name, email, password } = parsed.data

  try {
    // Creates the user (not logged in yet) and sends the verification email.
    await auth.api.signUpEmail({
      body: { name, email, password, callbackURL: VERIFY_EMAIL_CALLBACK_URL },
      headers: await headers()
    })
  } catch (error) {
    if (error instanceof APIError) return { error: error.message, values }
    throw error
  }

  redirect(`${VERIFY_EMAIL_CALLBACK_URL}?email=${encodeURIComponent(email)}`)
}

export async function loginAction(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const raw = Object.fromEntries(formData)
  const parsed = loginSchema.safeParse(raw)
  const values = { email: String(raw.email ?? '') }

  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values }
  }

  let userId: string
  try {
    const { user } = await auth.api.signInEmail({
      body: { ...parsed.data, callbackURL: VERIFY_EMAIL_CALLBACK_URL },
      headers: await headers()
    })
    userId = user.id
  } catch (error) {
    if (error instanceof APIError) {
      // Correct password but email not verified yet: Better Auth already emailed a new link.
      if (error.body?.code === 'EMAIL_NOT_VERIFIED') {
        return {
          error: 'Please verify your email first. We just sent you a new verification link.',
          values
        }
      }
      return { error: 'Invalid email or password', values }
    }
    throw error
  }

  redirect(await getHomePath(userId))
}

export async function resendVerificationAction(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const parsed = emailSchema.safeParse(Object.fromEntries(formData))
  const values = { email: String(formData.get('email') ?? '') }

  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values }
  }

  try {
    await auth.api.sendVerificationEmail({
      body: { email: parsed.data.email, callbackURL: VERIFY_EMAIL_CALLBACK_URL },
      headers: await headers()
    })
  } catch (error) {
    // Ignore errors such as "already verified" so we don't reveal which emails have accounts.
    if (!(error instanceof APIError)) throw error
  }

  return {
    message: "If that email has an account that isn't verified yet, we sent a new link.",
    values
  }
}

export async function requestPasswordResetAction(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const parsed = emailSchema.safeParse(Object.fromEntries(formData))
  const values = { email: String(formData.get('email') ?? '') }

  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values }
  }

  // Better Auth emails a link only if the account exists, but always answers the same way,
  // so nobody can use this form to find out who has an account.
  await auth.api.requestPasswordReset({
    body: { email: parsed.data.email, redirectTo: RESET_PASSWORD_CALLBACK_URL },
    headers: await headers()
  })

  return {
    message: 'If an account exists for that email, we sent a link to reset your password.',
    values
  }
}

export async function resetPasswordAction(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const parsed = resetPasswordSchema.safeParse(Object.fromEntries(formData))

  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error)
    if (fieldErrors.token) return { error: 'This reset link is invalid. Request a new one.' }
    return { fieldErrors }
  }

  try {
    await auth.api.resetPassword({
      body: { token: parsed.data.token, newPassword: parsed.data.password },
      headers: await headers()
    })
  } catch (error) {
    if (error instanceof APIError) {
      return { error: 'This reset link has expired or was already used. Request a new one.' }
    }
    throw error
  }

  redirect('/login?reset=1')
}

export async function logoutAction() {
  await auth.api.signOut({ headers: await headers() })
  const cookieStore = await cookies()
  for (const name of Object.values(COOKIE_NAMES)) cookieStore.delete(name)
  redirect('/')
}
