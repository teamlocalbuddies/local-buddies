import type { Metadata } from 'next'
import Link from 'next/link'
import { z } from 'zod'

import { LocationFilter } from '@/components/discover/location-filter'
import { getCountryName } from '@/lib/constants/countries'
import { getLanguageName } from '@/lib/constants/languages'
import { getDisplayName } from '@/lib/display-name'
import { prisma } from '@/lib/prisma'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Discover · Local Buddies' }

// T-11 Discover (list), T-12 Discover (map, ?view=map)
// Approved local guides, filtered by country and location (?country=CA&location=<id>).
// Language filters come later.
export default async function DiscoverPage({ searchParams }: PageProps<'/traveler/discover'>) {
  const session = await requireSession()

  // Every location, to fill the filters. Only countries with a location are offered.
  const locations = await prisma.location.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true, countryCode: true }
  })
  const countryCodes = [...new Set(locations.map((location) => location.countryCode))]
  const countries = countryCodes
    .map((code) => ({ code, name: getCountryName(code) }))
    .sort((a, b) => a.name.localeCompare(b.name))

  // Anything unknown in the URL is ignored (.catch) instead of showing an error page.
  const filters = z
    .object({
      country: z
        .string()
        .refine((code) => countryCodes.includes(code))
        .optional()
        .catch(undefined),
      location: z.string().optional().catch(undefined)
    })
    .parse(await searchParams)
  // A location only counts if it's in the chosen country.
  const location = locations.find(
    (option) => option.id === filters.location && option.countryCode === filters.country
  )

  const localGuides = await prisma.user.findMany({
    // Only approved, active local guides show up in Discover.
    where: {
      localGuideStatus: 'APPROVED',
      status: 'ACTIVE',
      id: { not: session.user.id },
      profile: location
        ? { locationId: location.id }
        : filters.country
          ? { location: { countryCode: filters.country } }
          : undefined
    },
    orderBy: { name: 'asc' },
    // Only public profile data — never select emails here.
    select: {
      id: true,
      name: true,
      profile: {
        select: {
          displayName: true,
          bio: true,
          nativeLanguageCodes: true,
          learningLanguageCodes: true,
          location: { select: { name: true, countryCode: true } }
        }
      }
    }
  })

  return (
    <>
      <h1 className="text-2xl font-bold">Discover</h1>
      <LocationFilter
        countries={countries}
        locations={locations}
        country={filters.country}
        locationId={location?.id}
      />
      {localGuides.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {filters.country ? 'No local guides here yet.' : 'No local guides yet.'}
        </p>
      ) : (
        <ul className="grid gap-3">
          {localGuides.map((guide) => (
            <li key={guide.id}>
              <Link
                href={`/traveler/discover/${guide.id}`}
                className="grid gap-1 rounded-xl border bg-card p-4 hover:bg-muted"
              >
                <span className="text-lg font-semibold">{getDisplayName(guide)}</span>
                {guide.profile ? (
                  <>
                    <span className="text-sm">
                      {guide.profile.location
                        ? `${guide.profile.location.name}, ${getCountryName(guide.profile.location.countryCode)}`
                        : 'No location'}
                    </span>
                    <span className="text-sm">
                      Native: {guide.profile.nativeLanguageCodes.map(getLanguageName).join(', ')}
                    </span>
                    <span className="text-sm">
                      Learning:{' '}
                      {guide.profile.learningLanguageCodes.map(getLanguageName).join(', ')}
                    </span>
                    {guide.profile.bio ? (
                      <span className="line-clamp-2 text-sm text-muted-foreground">
                        {guide.profile.bio}
                      </span>
                    ) : null}
                  </>
                ) : (
                  <span className="text-sm text-muted-foreground">No profile yet.</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
