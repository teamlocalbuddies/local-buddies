import type { LocalGuideStatus } from '@/generated/prisma/client'

/**
 * Who can send the ID form on /onboarding/verify-id: users who never applied (NONE) and users
 * whose application was rejected (REJECTED), to apply again.
 */
export function canSendIdForm(localGuideStatus: LocalGuideStatus) {
  return localGuideStatus === 'NONE' || localGuideStatus === 'REJECTED'
}
