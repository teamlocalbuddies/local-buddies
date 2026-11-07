import 'server-only'
import { cookies } from 'next/headers'

import { MODE_COOKIE_NAME, type Mode } from '@/lib/constants/modes'
import { prisma } from '@/lib/prisma'
import { modeSchema } from '@/lib/validations/mode'

export const MODE_HOME_PATHS: Record<Mode, string> = {
  traveler: '/traveler/discover',
  local: '/local/requests'
}

export const MODE_ONBOARDING_PATHS: Record<Mode, string> = {
  traveler: '/onboarding/traveler-profile',
  local: '/onboarding/local-profile'
}

export async function getMode(): Promise<Mode | null> {
  const value = (await cookies()).get(MODE_COOKIE_NAME)?.value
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
 * - no profile yet → /onboarding/mode (first time only: pick a mode, then fill in the profile)
 * - profile + mode cookie → that mode's home
 * - profile but no cookie (new device, cookie expired) → /traveler/discover
 * Locals who aren't approved yet are then sent on to ID verification by requireLocalGuide().
 */
export async function getHomePath(userId: string): Promise<string> {
  const [mode, profileExists] = await Promise.all([getMode(), hasProfile(userId)])
  if (!profileExists) return '/onboarding/mode'
  return MODE_HOME_PATHS[mode ?? 'traveler']
}

/**
 * Whether the profile form asks where the user is based (and requires it): approved local guides,
 * and users setting up local mode (mode cookie = 'local') who aren't approved yet.
 */
export async function needsLocation(isLocalGuide: boolean) {
  return isLocalGuide || (await getMode()) === 'local'
}
