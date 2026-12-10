import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { ProfileSetupForm } from '@/components/onboarding/profile-setup-form'
import { getAvatarCode } from '@/lib/constants/avatars'
import { COUNTRIES } from '@/lib/constants/countries'
import { LANGUAGES } from '@/lib/constants/languages'
import { getHomePath, getMode, hasProfile, MODE_ONBOARDING_PATHS } from '@/lib/mode'
import { requireSession } from '@/lib/session'
import { completeProfileSetupAction } from '@/server/actions/profile'

export const metadata: Metadata = { title: 'Traveler profile · Local Buddies' }

// T-05 Basic profile, T-06 Interests, Choose your avatar, Preview
export default async function TravelerProfileSetupPage() {
  const session = await requireSession()
  if (await hasProfile(session.user.id)) redirect(await getHomePath(session.user.id))
  const mode = await getMode()
  if (!mode) redirect('/onboarding/mode')
  if (mode !== 'traveler') redirect(MODE_ONBOARDING_PATHS[mode])

  return (
    <ProfileSetupForm
      mode="traveler"
      displayName={session.user.name}
      defaultAvatarCode={getAvatarCode(session.user.id)}
      action={completeProfileSetupAction}
      options={{ countries: COUNTRIES, languages: LANGUAGES }}
    />
  )
}
