import type { LocalGuideStatus, Role, UserStatus } from '@/generated/prisma/client'

// Labels for the user enums from prisma/schema.prisma, so every screen words them the same way.

// The user's mode as admins see it: "Traveler only" (never chose Local) or "Traveler + Local"
// (chose Local, whatever the review result). Derived from localGuideStatus.
export type UserMode = 'traveler' | 'local'

export const USER_MODE_LABELS: Record<UserMode, string> = {
  traveler: 'Traveler only',
  local: 'Traveler + Local'
}

export function getUserMode(localGuideStatus: LocalGuideStatus): UserMode {
  return localGuideStatus === 'NONE' ? 'traveler' : 'local'
}

// Review status of the local guide application. NONE = never applied.
export const LOCAL_GUIDE_STATUS_LABELS: Record<LocalGuideStatus, string> = {
  NONE: 'Not applied',
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected'
}

export const USER_STATUS_LABELS: Record<UserStatus, string> = {
  ACTIVE: 'Active',
  SUSPENDED: 'Suspended'
}

export const ROLE_LABELS: Record<Role, string> = {
  USER: 'User',
  ADMIN: 'Admin'
}
