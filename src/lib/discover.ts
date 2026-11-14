import 'server-only'
import { cookies } from 'next/headers'

import { COOKIE_NAMES } from '@/lib/constants/cookies'
import { discoverLocationSchema, type DiscoverLocation } from '@/lib/validations/discover'

const NO_SELECTION: DiscoverLocation = { country: null, city: null }

export async function getDiscoverLocation(): Promise<DiscoverLocation> {
  const value = (await cookies()).get(COOKIE_NAMES.discoverLocation)?.value
  if (!value) return NO_SELECTION
  try {
    return discoverLocationSchema.safeParse(JSON.parse(value)).data ?? NO_SELECTION
  } catch {
    return NO_SELECTION
  }
}
