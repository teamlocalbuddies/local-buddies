import { getLanguageName } from '@/lib/constants/languages'
import { getDisplayName } from '@/lib/display-name'
import type { MeetupDetail } from '@/lib/meetups'

type PersonCardProps = {
  // e.g. "Traveler" or "Local guide"
  label: string
  person: MeetupDetail['traveler']
}

function languageNames(codes: string[] | undefined) {
  return codes?.length ? codes.map(getLanguageName).join(', ') : '—'
}

// The other person in a meetup: name, bio and languages.
export function PersonCard({ label, person }: PersonCardProps) {
  return (
    <section className="grid gap-2 rounded-xl border bg-card p-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <h2 className="text-lg font-semibold">{getDisplayName(person)}</h2>
      {person.profile?.bio ? <p className="text-sm">{person.profile.bio}</p> : null}
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
        <dt className="text-muted-foreground">Native</dt>
        <dd>{languageNames(person.profile?.nativeLanguageCodes)}</dd>
        <dt className="text-muted-foreground">Learning</dt>
        <dd>{languageNames(person.profile?.learningLanguageCodes)}</dd>
      </dl>
    </section>
  )
}
