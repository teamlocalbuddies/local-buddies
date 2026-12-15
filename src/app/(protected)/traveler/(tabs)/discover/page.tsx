import type { Metadata } from 'next'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

import { DiscoverHero } from '@/components/discover/discover-hero'
import { LanguagePicker } from '@/components/discover/language-picker'
import { LocalGuideCard } from '@/components/discover/local-guide-card'
import { LocationPicker } from '@/components/discover/location-picker'
import { Pagination } from '@/components/layout/pagination'
import { SwitchModeButton } from '@/components/layout/switch-mode-button'
import { DesignImage } from '@/components/onboarding/design-image'
import { getBadgeProgressForUsers, getTopBadges } from '@/lib/badges'
import { getCountryName } from '@/lib/constants/countries'
import { getLanguageName } from '@/lib/constants/languages'
import { getInterestLabels } from '@/lib/constants/profile-options'
import { getAvatarCode } from '@/lib/constants/avatars'
import { getDiscoverLocation } from '@/lib/discover'
import type { Prisma } from '@/generated/prisma/client'
import { prisma } from '@/lib/prisma'
import { getReviewStatsForUsers } from '@/lib/reviews'
import { requireSession } from '@/lib/session'
import { discoverSearchParamsSchema } from '@/lib/validations/discover'

export const metadata: Metadata = { title: 'Discover · Local Buddies' }

const ALL = 'all'
const GUIDES_PER_PAGE = 10

/** The Discover URL for a language filter and page; leaves out the defaults. */
function discoverHref(language: string | undefined, page = 1) {
  const params = new URLSearchParams()
  if (language) params.set('language', language)
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return query ? `/traveler/discover?${query}` : '/traveler/discover'
}

export default async function DiscoverPage({
  searchParams
}: {
  searchParams: Promise<{ language?: string; page?: string }>
}) {
  const session = await requireSession()
  const saved = await getDiscoverLocation()
  // The place is saved in a cookie (LocationPicker); the language and page are in the URL.
  const filters = discoverSearchParamsSchema.parse(await searchParams)

  const [locations, myProfile] = await Promise.all([
    prisma.location.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, countryCode: true }
    }),
    // The traveler's own languages, for the hero's "Find locals learning …" shortcuts.
    prisma.userProfile.findUnique({
      where: { userId: session.user.id },
      select: { nativeLanguageCodes: true }
    })
  ])

  const countries = [...new Set(locations.map((location) => location.countryCode))]
    .map((code) => ({ code, name: getCountryName(code) }))
    .sort((a, b) => a.name.localeCompare(b.name))

  const selectedCity = locations.find((location) => location.id === saved.city)
  const selectedCountry = countries.find(
    (item) => item.code === (selectedCity?.countryCode ?? saved.country)
  )
  const cities = selectedCountry
    ? locations.filter((location) => location.countryCode === selectedCountry.code)
    : locations
  const placeName = selectedCity?.name ?? selectedCountry?.name

  // Guides that can be contacted, in the chosen place (any language).
  const placeFilter: Prisma.UserProfileWhereInput = selectedCity
    ? { locationId: selectedCity.id }
    : selectedCountry
      ? { location: { countryCode: selectedCountry.code } }
      : {}
  const guidesInPlace: Prisma.UserWhereInput = {
    localGuideStatus: 'APPROVED',
    status: 'ACTIVE',
    id: { not: session.user.id },
    profile: placeFilter
  }
  // ...who are also learning the chosen language (so a traveler can find someone to practice with).
  const where: Prisma.UserWhereInput = filters.language
    ? {
        ...guidesInPlace,
        profile: { ...placeFilter, learningLanguageCodes: { has: filters.language } }
      }
    : guidesInPlace

  const [guideCount, guideLanguages] = await Promise.all([
    prisma.user.count({ where }),
    // Only offer languages that some guide in this place is learning, so a filter never comes back
    // empty.
    prisma.userProfile.findMany({
      where: { user: guidesInPlace },
      select: { learningLanguageCodes: true }
    })
  ])

  const languageCodes = new Set(guideLanguages.flatMap((profile) => profile.learningLanguageCodes))
  // Keep the chosen language in the list even after changing place, so the picker can show it.
  if (filters.language) languageCodes.add(filters.language)
  const languageOptions = [...languageCodes]
    .map((code) => ({ value: code, label: getLanguageName(code), href: discoverHref(code) }))
    .sort((a, b) => a.label.localeCompare(b.label))
  const languageName = filters.language ? getLanguageName(filters.language) : null

  // The traveler's native languages that a guide here is learning (at most 2, to keep it small).
  const heroSuggestions = (myProfile?.nativeLanguageCodes ?? [])
    .filter((code) => code !== filters.language && languageCodes.has(code))
    .slice(0, 2)
    .map((code) => ({ label: getLanguageName(code), href: discoverHref(code) }))

  // An old link may point past the last page (e.g. fewer guides now): show the last page instead.
  const totalPages = Math.max(1, Math.ceil(guideCount / GUIDES_PER_PAGE))
  const page = Math.min(filters.page, totalPages)

  const localGuides = await prisma.user.findMany({
    where,
    // `id` breaks ties between equal names, so no guide shows up on two pages.
    orderBy: [{ name: 'asc' }, { id: 'asc' }],
    skip: (page - 1) * GUIDES_PER_PAGE,
    take: GUIDES_PER_PAGE,
    select: {
      id: true,
      name: true,
      profile: {
        select: {
          photoUrl: true,
          avatarCode: true,
          interestCodes: true,
          learningLanguageCodes: true,
          specialty: true
        }
      }
    }
  })

  // Load ratings and badges for the whole list.
  const guideIds = localGuides.map((guide) => guide.id)
  const [reviewStats, badgesByGuide] = await Promise.all([
    getReviewStatsForUsers(guideIds),
    getBadgeProgressForUsers(guideIds)
  ])

  return (
    <div className="grid gap-3">
      <header className="flex items-center gap-3">
        <h1 className="flex-1 text-2xl font-bold">Discover</h1>
        <SwitchModeButton to="local" />
      </header>

      {locations.length > 0 ? (
        <>
          <DiscoverHero suggestions={heroSuggestions} />
          <LocationPicker
            afterApplyHref={discoverHref(filters.language)}
            label="Country"
            icon="globe"
            title="Choose a country"
            searchPlaceholder="Search countries"
            selectedValue={selectedCountry?.code ?? ALL}
            options={[
              { value: ALL, label: 'All countries', country: '', city: '' },
              ...countries.map(({ code, name }) => ({
                value: code,
                label: name,
                country: code,
                city: ''
              }))
            ]}
          />
          <LocationPicker
            afterApplyHref={discoverHref(filters.language)}
            label="City"
            icon="pin"
            title="Choose a city"
            searchPlaceholder={
              selectedCountry ? `Search cities in ${selectedCountry.name}` : 'Search cities'
            }
            selectedValue={selectedCity?.id ?? ALL}
            options={[
              {
                value: ALL,
                label: 'All cities',
                country: selectedCountry?.code ?? '',
                city: ''
              },
              ...cities.map(({ id, name, countryCode }) => ({
                value: id,
                label: name,
                country: countryCode,
                city: id
              }))
            ]}
          />
          <LanguagePicker
            selectedValue={filters.language ?? ALL}
            options={[
              { value: ALL, label: 'Any language', href: discoverHref(undefined) },
              ...languageOptions
            ]}
          />
          <Link
            href="/traveler/discover/ask"
            className="flex items-center gap-2.5 rounded-xl border border-primary-soft bg-primary-subtle px-3.5 py-2.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <DesignImage name="mascot" size={36} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-base font-semibold text-primary">Ask Local Buddy</span>
              <span className="text-xs font-medium text-muted-foreground">
                Tell me what you want to do{selectedCountry ? ` in ${selectedCountry.name}` : ''}
              </span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-primary" />
          </Link>

          <p className="text-xs font-medium text-muted-foreground">
            {guideCount} {guideCount === 1 ? 'local' : 'locals'}
            {placeName ? ` in ${placeName}` : ''}
            {languageName ? ` learning ${languageName}` : ''}
          </p>

          {localGuides.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No local guides {placeName ? `in ${placeName} ` : ''}
              {languageName ? `learning ${languageName} ` : ''}yet.
            </p>
          ) : (
            <ul className="grid grid-cols-1 gap-3">
              {localGuides.map((guide) => (
                <li key={guide.id}>
                  <LocalGuideCard
                    href={`/traveler/discover/${guide.id}`}
                    name={guide.name}
                    photoUrl={guide.profile?.photoUrl ?? null}
                    character={getAvatarCode(guide.id, guide.profile?.avatarCode)}
                    isVerified
                    rating={reviewStats.get(guide.id)?.average ?? null}
                    reviewCount={reviewStats.get(guide.id)?.count ?? 0}
                    badges={getTopBadges(badgesByGuide.get(guide.id) ?? [])}
                    learningLanguages={(guide.profile?.learningLanguageCodes ?? []).map(
                      getLanguageName
                    )}
                    interests={getInterestLabels(guide.profile?.interestCodes ?? [])}
                    specialty={guide.profile?.specialty}
                  />
                </li>
              ))}
            </ul>
          )}

          <Pagination
            page={page}
            totalPages={totalPages}
            getHref={(target) => discoverHref(filters.language, target)}
          />
        </>
      ) : (
        <p className="text-sm text-muted-foreground">Local Buddies isn&apos;t available yet.</p>
      )}
    </div>
  )
}
