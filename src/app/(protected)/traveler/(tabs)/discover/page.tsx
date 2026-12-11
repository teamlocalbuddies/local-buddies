import type { Metadata } from 'next'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

import { LocalGuideCard } from '@/components/discover/local-guide-card'
import { LocationPicker } from '@/components/discover/location-picker'
import { SwitchModeButton } from '@/components/layout/switch-mode-button'
import { DesignImage } from '@/components/onboarding/design-image'
import { getBadgeProgressForUsers, getTopBadges } from '@/lib/badges'
import { getCountryName } from '@/lib/constants/countries'
import { getLanguageName } from '@/lib/constants/languages'
import { getInterestLabels } from '@/lib/constants/profile-options'
import { getAvatarCode } from '@/lib/constants/avatars'
import { getDiscoverLocation } from '@/lib/discover'
import { prisma } from '@/lib/prisma'
import { getReviewStatsForUsers } from '@/lib/reviews'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Discover · Local Buddies' }

const ALL = 'all'

export default async function DiscoverPage() {
  const session = await requireSession()
  const saved = await getDiscoverLocation()

  const locations = await prisma.location.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true, countryCode: true }
  })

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

  const localGuides = await prisma.user.findMany({
    where: {
      localGuideStatus: 'APPROVED',
      status: 'ACTIVE',
      id: { not: session.user.id },
      ...(selectedCity
        ? { profile: { locationId: selectedCity.id } }
        : selectedCountry
          ? { profile: { location: { countryCode: selectedCountry.code } } }
          : {})
    },
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      profile: {
        select: {
          photoUrl: true,
          avatarCode: true,
          nativeLanguageCodes: true,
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
          <LocationPicker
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
            {localGuides.length} {localGuides.length === 1 ? 'local' : 'locals'}
            {placeName ? ` in ${placeName}` : ''}
          </p>

          {localGuides.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No local guides {placeName ? `in ${placeName} ` : ''}yet.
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
                    nativeLanguages={(guide.profile?.nativeLanguageCodes ?? []).map(
                      getLanguageName
                    )}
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
        </>
      ) : (
        <p className="text-sm text-muted-foreground">Local Buddies isn&apos;t available yet.</p>
      )}
    </div>
  )
}
