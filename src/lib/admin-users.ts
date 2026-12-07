import 'server-only'

import { prisma } from '@/lib/prisma'

/**
 * One user with everything the admin pages show (/admin/users/[id] and /admin/id-reviews/[id]),
 * or null if there's no user with this id. Only call it after requireAdmin().
 */
export async function getUserForAdmin(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      createdAt: true,
      role: true,
      status: true,
      localGuideStatus: true,
      localGuideRejectionReason: true,
      localGuideReviewedAt: true,
      // The ID details sent on /onboarding/verify-id (null if the user never sent them).
      idVerification: {
        select: {
          legalName: true,
          dateOfBirth: true,
          nationalityCode: true,
          idType: true,
          idNumber: true,
          submittedAt: true
        }
      },
      profile: {
        select: {
          displayName: true,
          photoUrl: true,
          avatarCode: true,
          nationalityCode: true,
          nativeLanguageCodes: true,
          learningLanguageCodes: true,
          bio: true,
          dateOfBirth: true,
          location: { select: { name: true, countryCode: true } }
        }
      }
    }
  })
}

export type UserForAdmin = NonNullable<Awaited<ReturnType<typeof getUserForAdmin>>>
