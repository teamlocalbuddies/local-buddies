import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { EditProfileForm } from '@/components/profile/edit-profile-form'
import { COUNTRIES } from '@/lib/constants/countries'
import { LANGUAGE_CODES, LANGUAGES, type LanguageCode } from '@/lib/constants/languages'
import { getAvatarCode } from '@/lib/constants/avatars'
import { INTEREST_CODES, type InterestCode } from '@/lib/constants/profile-options'
import { getHomePath, getMode, needsLocation } from '@/lib/mode'
import { prisma } from '@/lib/prisma'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Edit profile · Local Buddies' }

function toLanguageCodes(codes: string[]) {
  return codes.filter((code): code is LanguageCode => LANGUAGE_CODES.includes(code as LanguageCode))
}

// C-08 Edit profile, C-08a Edit interests
export default async function EditProfilePage() {
  const session = await requireSession()
  const [profile, mode, showLocation] = await Promise.all([
    prisma.userProfile.findUnique({
      where: { userId: session.user.id },
      select: {
        nationalityCode: true,
        nativeLanguageCodes: true,
        learningLanguageCodes: true,
        bio: true,
        interestCodes: true,
        photoUrl: true,
        avatarCode: true,
        locationId: true,
        location: { select: { name: true } },
        specialty: true
      }
    }),
    getMode(),
    needsLocation(session.user.localGuideStatus)
  ])
  if (!profile) redirect(await getHomePath(session.user.id))

  return (
    <EditProfileForm
      options={{ countries: COUNTRIES, languages: LANGUAGES }}
      backHref={mode === 'local' ? '/local/profile' : '/traveler/profile'}
      character={getAvatarCode(session.user.id, profile.avatarCode)}
      photoUrl={profile.photoUrl}
      locationId={showLocation ? profile.locationId : null}
      locationName={profile.location?.name ?? null}
      specialty={showLocation ? (profile.specialty ?? '') : null}
      initialValues={{
        name: session.user.name,
        nationalityCode: profile.nationalityCode,
        nativeLanguageCodes: toLanguageCodes(profile.nativeLanguageCodes),
        learningLanguageCodes: toLanguageCodes(profile.learningLanguageCodes),
        bio: profile.bio ?? ''
      }}
      initialInterests={profile.interestCodes.filter((code): code is InterestCode =>
        INTEREST_CODES.includes(code as InterestCode)
      )}
    />
  )
}
