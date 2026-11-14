'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'

import { prisma } from '@/lib/prisma'
import { canSendIdForm } from '@/lib/id-verification'
import { requireSession } from '@/lib/session'
import { idVerificationSchema, type IdVerificationInput } from '@/lib/validations/id-verification'

export type IdVerificationFormState = {
  fieldErrors?: Partial<Record<keyof IdVerificationInput, string[]>>
  // What the user typed, so the form keeps it after an error (React resets forms after submit).
  values?: Record<keyof IdVerificationInput, string>
}

/**
 * /onboarding/verify-id: saves the user's ID details (replacing earlier ones when applying again)
 * and makes their local guide application PENDING. An admin then approves or rejects it on /admin/id-reviews/[id].
 */
export async function submitIdVerificationAction(
  _prev: IdVerificationFormState,
  formData: FormData
): Promise<IdVerificationFormState> {
  const session = await requireSession()

  // Users who never applied (NONE) or were rejected (REJECTED, applying again) can send the form.
  // Same rule as canSendIdForm() in src/lib/id-verification.ts.
  if (!canSendIdForm(session.user.localGuideStatus)) redirect('/onboarding/verify-id')

  // Local guides need a city (travelers find them by location). /onboarding/verify-id asks for it
  // before showing the form, so this only stops forms sent some other way.
  const profile = await prisma.userProfile.findUnique({
    where: { userId: session.user.id },
    select: { locationId: true }
  })
  if (!profile?.locationId) redirect('/onboarding/verify-id')

  const values = {
    legalName: String(formData.get('legalName') ?? ''),
    dateOfBirth: String(formData.get('dateOfBirth') ?? ''),
    nationalityCode: String(formData.get('nationalityCode') ?? ''),
    idType: String(formData.get('idType') ?? ''),
    idNumber: String(formData.get('idNumber') ?? '')
  }
  const parsed = idVerificationSchema.safeParse(values)
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values }
  }

  const data = {
    ...parsed.data,
    dateOfBirth: new Date(`${parsed.data.dateOfBirth}T00:00:00Z`),
    submittedAt: new Date()
  }
  // Both or nothing: the ID details and the PENDING status.
  await prisma.$transaction([
    prisma.idVerification.upsert({
      where: { userId: session.user.id },
      update: data,
      create: { ...data, userId: session.user.id }
    }),
    prisma.user.update({
      where: { id: session.user.id },
      data: {
        localGuideStatus: 'PENDING',
        localGuideRejectionReason: null,
        localGuideReviewedAt: null
      }
    })
  ])

  revalidatePath('/admin', 'layout')
  redirect('/onboarding/verify-id')
}
