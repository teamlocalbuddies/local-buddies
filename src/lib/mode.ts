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

export async function getHomePath(userId: string): Promise<string> {
  const [mode, profileExists] = await Promise.all([getMode(), hasProfile(userId)])
  if (!mode || !profileExists) return '/onboarding/mode'
  return MODE_HOME_PATHS[mode]
}
