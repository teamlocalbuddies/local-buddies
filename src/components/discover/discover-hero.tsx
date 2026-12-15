import Link from 'next/link'
import { Languages } from 'lucide-react'

type DiscoverHeroProps = {
  /**
   * Shortcuts to the traveler's own languages, e.g. { label: 'Portuguese', href: '?language=pt' }.
   * Only languages some guide here is learning, and not the one already chosen.
   */
  suggestions: { label: string; href: string }[]
}

// Top of Discover: explains that travelers pick a local who is learning their language.
// Amber like the "· Learning" chips on the cards, so the two read as the same idea.
export function DiscoverHero({ suggestions }: DiscoverHeroProps) {
  return (
    <section
      aria-labelledby="discover-hero-title"
      className="flex flex-col gap-3 rounded-2xl bg-cta-subtle p-4"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-cta text-cta-foreground">
          <Languages aria-hidden className="size-5" />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 id="discover-hero-title" className="text-lg font-semibold">
            Meet a local who&apos;s learning your language
          </h2>
          <p className="text-sm text-secondary-text">
            Every local here is practicing a language. Help them with yours, and they&apos;ll show
            you their city.
          </p>
        </div>
      </div>

      {suggestions.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {suggestions.map(({ label, href }) => (
            <li key={href}>
              <Link
                href={href}
                className="inline-flex rounded-full bg-card px-3 py-1.5 text-sm font-semibold text-cta-text outline-none hover:bg-background focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                Find locals learning {label}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}
