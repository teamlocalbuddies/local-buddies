'use server'

// Auth Server Actions. These are public on purpose (the user isn't logged in yet).
// Any other action that needs a logged-in user must start with `await requireSession()`.

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { APIError } from 'better-auth/api'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { loginSchema, signUpSchema } from '@/lib/validations/auth'

export type AuthFormState = {
  error?: string
  fieldErrors?: Partial<Record<'name' | 'email' | 'password', string[]>>
  values?: { name?: string; email?: string }
}

export async function signUpAction(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const raw = Object.fromEntries(formData)
  const parsed = signUpSchema.safeParse(raw)
  const values = { name: String(raw.name ?? ''), email: String(raw.email ?? '') }

  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values }
  }

  try {
    await auth.api.signUpEmail({ body: parsed.data, headers: await headers() })
  } catch (error) {
    if (error instanceof APIError) return { error: error.message, values }
    throw error
  }

  redirect('/users')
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

  try {
    await auth.api.signInEmail({ body: parsed.data, headers: await headers() })
  } catch (error) {
    if (error instanceof APIError) return { error: 'Invalid email or password', values }
    throw error
  }

  redirect('/users')
}

export async function logoutAction() {
  await auth.api.signOut({ headers: await headers() })
  redirect('/')
}
