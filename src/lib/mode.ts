import 'server-only'
import { cookies } from 'next/headers'

import { COOKIE_NAMES } from '@/lib/constants/cookies'
import type { Mode } from '@/lib/constants/modes'
import type { LocalGuideStatus } from '@/generated/prisma/client'
import { prisma } from '@/lib/prisma'
import { modeSchema } from '@/lib/validations/mode'

export const MODE_HOME_PATHS: Record<Mode, string> = {
  traveler: '/traveler/discover',
  local: '/local/requests'
}

export const MODE_PROFILE_PATHS: Record<Mode, string> = {
  traveler: '/traveler/profile',
  local: '/local/profile'
}

export const MODE_ONBOARDING_PATHS: Record<Mode, string> = {
  traveler: '/onboarding/traveler-profile',
  local: '/onboarding/local-profile'
}

export async function getMode(): Promise<Mode | null> {
  const value = (await cookies()).get(COOKIE_NAMES.mode)?.value
  return modeSchema.safeParse(value).data ?? null
}

export async function hasProfile(userId: string): Promise<boolean> {
  const profile = await prisma.userProfile.findUnique({
    where: { userId },
    select: { id: true }
  })
  return profile !== null
}

/**
 * Where to send a logged-in user (after login, or when they open an auth page):
 * - admins → /admin/users
 * - no profile yet → /onboarding/mode (first time only: pick a mode, then fill in the profile)
 * - profile + mode cookie → that mode's home
 * - profile but no cookie (new device, cookie expired) → /traveler/discover
 * Locals who aren't approved yet are then sent on to ID verification by requireLocalGuide().
 */
export async function getHomePath(userId: string): Promise<string> {
  const [mode, user] = await Promise.all([
    getMode(),
    prisma.user.findUnique({
      where: { id: userId },
      select: { role: true, profile: { select: { id: true } } }
    })
  ])
  // Admins land on the Users page (the admin home, with the summary cards).
  if (user?.role === 'ADMIN') return '/admin/users'
  if (!user?.profile) return '/onboarding/mode'
  return MODE_HOME_PATHS[mode ?? 'traveler']
}

/**
 * Whether the profile form asks where the user is based (and requires it): anyone who is or wants
 * to be a local guide (localGuideStatus isn't NONE), and users setting up local mode.
 */
export async function needsLocation(localGuideStatus: LocalGuideStatus) {
  return localGuideStatus !== 'NONE' || (await getMode()) === 'local'
}
