import { ProfileForm } from '@/components/profile/profile-form'
import type { LocalGuideStatus } from '@/generated/prisma/client'
import { COUNTRIES, getCountryName } from '@/lib/constants/countries'
import { LANGUAGES } from '@/lib/constants/languages'
import { needsLocation } from '@/lib/mode'
import { prisma } from '@/lib/prisma'
import { completeProfileSetupAction, saveProfileAction } from '@/server/actions/profile'

type MyProfileProps = {
  userId: string
  // From session.user.localGuideStatus: (future) guides must say where they are based.
  localGuideStatus: LocalGuideStatus
  // Onboarding (first profile): different title and button, and continues to the app after saving.
  onboarding?: boolean
}

// Profile form screen content, shared by /traveler/profile, /local/profile and the onboarding
// profile steps.
export async function MyProfile({ userId, localGuideStatus, onboarding = false }: MyProfileProps) {
  const showLocation = await needsLocation(localGuideStatus)
  const [profile, locations] = await Promise.all([
    prisma.userProfile.findUnique({
      where: { userId },
      select: {
        displayName: true,
        nationalityCode: true,
        nativeLanguageCodes: true,
        learningLanguageCodes: true,
        interestCodes: true,
        bio: true,
        locationId: true
      }
    }),
    showLocation
      ? prisma.location.findMany({
          orderBy: [{ countryCode: 'asc' }, { name: 'asc' }],
          select: { id: true, name: true, countryCode: true }
        })
      : []
  ])

  return (
    <>
      <h1 className="text-2xl font-bold">{onboarding ? 'Set up your profile' : 'My profile'}</h1>
      {profile || onboarding ? null : (
        <p className="text-sm text-muted-foreground">
          You don&apos;t have a profile yet. Fill it in so other people can find you.
        </p>
      )}
      <ProfileForm
        action={onboarding ? completeProfileSetupAction : saveProfileAction}
        submitLabel={onboarding ? 'Continue' : 'Save profile'}
        countries={COUNTRIES}
        languages={LANGUAGES}
        needsDateOfBirth={!profile}
        // e.g. "Vancouver, Canada". Empty when the user doesn't need a location (hides the field).
        locations={locations.map((location) => ({
          id: location.id,
          name: `${location.name}, ${getCountryName(location.countryCode)}`
        }))}
        initialValues={{
          displayName: profile?.displayName ?? '',
          nationalityCode: profile?.nationalityCode ?? '',
          nativeLanguageCodes: profile?.nativeLanguageCodes ?? [],
          learningLanguageCodes: profile?.learningLanguageCodes ?? [],
          interestCodes: profile?.interestCodes ?? [],
          bio: profile?.bio ?? '',
          locationId: profile?.locationId ?? '',
          dateOfBirth: ''
        }}
      />
    </>
  )
}
