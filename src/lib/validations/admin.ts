import { z } from 'zod'

export const REJECTION_REASON_MAX_LENGTH = 500

// Rejecting a local guide application. The reason is shown to the user on /onboarding/verify-id.
export const rejectLocalGuideSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, 'Tell the user why their application was rejected')
    .max(REJECTION_REASON_MAX_LENGTH, `Use up to ${REJECTION_REASON_MAX_LENGTH} characters`)
})

export const userStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'SUSPENDED'], 'Choose a status')
})

// /admin/admins: make an existing user an admin by email.
export const makeAdminSchema = z.object({
  email: z.email('Enter a valid email').trim().toLowerCase()
})

export type RejectLocalGuideInput = z.infer<typeof rejectLocalGuideSchema>
export type MakeAdminInput = z.infer<typeof makeAdminSchema>
