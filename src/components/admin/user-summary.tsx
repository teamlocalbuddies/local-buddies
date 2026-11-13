import { getCountryName } from '@/lib/constants/countries'
import { getLanguageName } from '@/lib/constants/languages'
import { getUserMode, USER_MODE_LABELS } from '@/lib/constants/user-statuses'
import type { UserForAdmin } from '@/lib/admin-users'
import { getDisplayName } from '@/lib/display-name'
import { formatDateTime } from '@/lib/format'

// Shared by /admin/users/[id] and /admin/id-reviews/[id].

/** Page title with the user's name, email, join date and mode. */
export function UserHeader({ user }: { user: UserForAdmin }) {
  return (
    <div className="grid gap-1">
      <h1 className="text-2xl font-bold">{getDisplayName(user)}</h1>
      <p className="text-sm text-muted-foreground">
        {user.email} · {user.emailVerified ? 'email verified' : 'email not verified'} · joined{' '}
        {formatDateTime(user.createdAt)} · {USER_MODE_LABELS[getUserMode(user.localGuideStatus)]}
      </p>
    </div>
  )
}

/** The ID details the user sent on /onboarding/verify-id, read-only. */
export function UserIdDetails({
  idVerification
}: {
  idVerification: UserForAdmin['idVerification']
}) {
  return (
    <section className="grid gap-3 rounded-xl border bg-card p-4">
      <h2 className="text-xl font-bold">ID details</h2>
      {idVerification ? (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          {[
            { label: 'Legal name', value: idVerification.legalName },
            {
              label: 'Date of birth',
              value: idVerification.dateOfBirth.toISOString().slice(0, 10)
            },
            { label: 'Nationality', value: getCountryName(idVerification.nationalityCode) },
            { label: 'ID type', value: idVerification.idType },
            { label: 'ID number', value: idVerification.idNumber },
            { label: 'Sent', value: formatDateTime(idVerification.submittedAt) }
          ].map((row) => (
            <div key={row.label} className="contents">
              <dt className="text-muted-foreground">{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="text-sm text-muted-foreground">This user hasn&apos;t sent their ID.</p>
      )}
    </section>
  )
}

/** The user's profile, read-only (only the user can edit their own profile). */
export function UserProfileDetails({ profile }: { profile: UserForAdmin['profile'] }) {
  return (
    <section className="grid gap-3 rounded-xl border bg-card p-4">
      <h2 className="text-xl font-bold">Profile</h2>
      {profile ? (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          {[
            { label: 'Display name', value: profile.displayName },
            { label: 'Nationality', value: getCountryName(profile.nationalityCode) },
            { label: 'Date of birth', value: profile.dateOfBirth.toISOString().slice(0, 10) },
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
            <div key={row.label} className="contents">
              <dt className="text-muted-foreground">{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="text-sm text-muted-foreground">This user has no profile yet.</p>
      )}
    </section>
  )
}
