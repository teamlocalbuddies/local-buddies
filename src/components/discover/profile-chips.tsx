type LanguageChipsProps = {
  nativeLanguages: string[]
  learningLanguages: string[]
}

export function LanguageChips({ nativeLanguages, learningLanguages }: LanguageChipsProps) {
  return (
    <ul aria-label="Languages" className="flex flex-wrap gap-1.5">
      {nativeLanguages.map((language) => (
        <li
          key={`native-${language}`}
          className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary"
        >
          {language} · Native
        </li>
      ))}
      {learningLanguages.map((language) => (
        <li
          key={`learning-${language}`}
          className="rounded-full bg-cta-subtle px-2.5 py-1 text-xs font-medium text-cta-text"
        >
          {language} · Learning
        </li>
      ))}
    </ul>
  )
}

export function InterestChips({ interests }: { interests: string[] }) {
  if (interests.length === 0) return null
  return (
    <ul aria-label="Interests" className="flex flex-wrap gap-x-2 gap-y-1.5">
      {interests.map((interest) => (
        <li
          key={interest}
          className="rounded-full border bg-card px-2.5 py-1 text-xs font-medium text-secondary-text"
        >
          {interest}
        </li>
      ))}
    </ul>
  )
}
