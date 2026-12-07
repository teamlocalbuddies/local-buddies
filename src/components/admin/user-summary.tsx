import { ProfilePhoto } from '@/components/profile/profile-photo'
import { Card } from '@/components/ui/card'
import { getAvatarCode } from '@/lib/constants/avatars'
import { getCountryName } from '@/lib/constants/countries'
import { getLanguageName } from '@/lib/constants/languages'
import type { UserForAdmin } from '@/lib/admin-users'
import { formatDate } from '@/lib/format'

/** The user's profile, read-only (only the user can edit their own profile). */
export function UserProfileDetails({
  userId,
  profile
}: {
  userId: string
  profile: UserForAdmin['profile']
}) {
  return (
    <Card className="grid gap-4 rounded-2xl border p-6 ring-0">
      <h2 className="text-lg font-semibold">Profile</h2>
      {profile ? (
        <ProfilePhoto
          photoUrl={profile.photoUrl}
          character={getAvatarCode(userId, profile.avatarCode)}
          size={96}
        />
      ) : null}
      {profile ? (
        <dl className="grid gap-4 sm:grid-cols-2">
          {[
            { label: 'Display name', value: profile.displayName },
            { label: 'Nationality', value: getCountryName(profile.nationalityCode) },
            { label: 'Date of birth', value: formatDate(profile.dateOfBirth) },
            {
              label: 'Location',
              value: profile.location
                ? `${profile.location.name}, ${getCountryName(profile.location.countryCode)}`
                : '—'
            },
            {
              label: 'Native languages',
              value: profile.nativeLanguageCodes.map(getLanguageName).join(', ') || '—'
            },
            {
              label: 'Learning',
              value: profile.learningLanguageCodes.map(getLanguageName).join(', ') || '—'
            },
            { label: 'Bio', value: profile.bio || '—' }
          ].map((row) => (
            <div
              key={row.label}
              className={row.label === 'Bio' ? 'grid gap-1 sm:col-span-2' : 'grid gap-1'}
            >
              <dt className="text-xs font-medium text-muted-foreground">{row.label}</dt>
              <dd className="text-sm font-normal wrap-break-word whitespace-pre-wrap">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="text-sm text-muted-foreground">This user has no profile yet.</p>
      )}
    </Card>
  )
}
