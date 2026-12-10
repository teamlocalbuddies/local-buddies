import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { ProfileSetupForm } from '@/components/onboarding/profile-setup-form'
import { getAvatarCode } from '@/lib/constants/avatars'
import { COUNTRIES, COUNTRY_CODES } from '@/lib/constants/countries'
import { LANGUAGES } from '@/lib/constants/languages'
import { getHomePath, getMode, hasProfile, MODE_ONBOARDING_PATHS } from '@/lib/mode'
import { prisma } from '@/lib/prisma'
import { requireSession } from '@/lib/session'
import { completeProfileSetupAction } from '@/server/actions/profile'

export const metadata: Metadata = { title: 'Local profile · Local Buddies' }

// L-02 Local profile, L-03 Home area, L-04 Interests, Choose your avatar, Preview
export default async function LocalProfileSetupPage() {
  const session = await requireSession()
  if (await hasProfile(session.user.id)) redirect(await getHomePath(session.user.id))
  const mode = await getMode()
  if (!mode) redirect('/onboarding/mode')
  if (mode !== 'local') redirect(MODE_ONBOARDING_PATHS[mode])
  const locations = await prisma.location.findMany({
    select: { id: true, name: true, countryCode: true },
    orderBy: { name: 'asc' }
  })
  const options = locations.flatMap((location) => {
    const countryCode = z.enum(COUNTRY_CODES).safeParse(location.countryCode)
    return countryCode.success ? [{ ...location, countryCode: countryCode.data }] : []
  })

  return (
    <ProfileSetupForm
      mode="local"
      displayName={session.user.name}
      defaultAvatarCode={getAvatarCode(session.user.id)}
      action={completeProfileSetupAction}
      locations={options}
      options={{ countries: COUNTRIES, languages: LANGUAGES }}
    />
  )
}
