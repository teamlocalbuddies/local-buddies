import { z } from 'zod'

import { DISPLAY_NAME_MAX_LENGTH } from '@/lib/validations/profile'

export const PASSWORD_MIN_LENGTH = 8

export const signUpSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(DISPLAY_NAME_MAX_LENGTH, `Name must be at most ${DISPLAY_NAME_MAX_LENGTH} characters`),
  email: z.email('Enter a valid email').trim().toLowerCase(),
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`),
  ageConfirmed: z.literal('on', { error: 'You must be 18 or older to sign up' }),
  termsAccepted: z.literal('on', {
    error: 'Please agree to the Terms of Service and Privacy Policy'
  })
})

export const loginSchema = z.object({
  email: z.email('Enter a valid email').trim().toLowerCase(),
  password: z.string().min(1, 'Password is required')
})

export const emailSchema = z.object({
  email: z.email('Enter a valid email').trim().toLowerCase()
})

export const passwordResetDoneSchema = z.object({
  reset: z.literal('1')
})

export const resetPasswordTokenSchema = z.object({
  token: z.string().min(1)
})

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, 'Missing reset token'),
    password: z
      .string()
      .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`),
    confirmPassword: z.string()
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  })

export type SignUpInput = z.infer<typeof signUpSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>
