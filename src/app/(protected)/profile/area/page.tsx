import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { HomeAreaForm } from '@/components/profile/home-area-form'
import { getCountryName } from '@/lib/constants/countries'
import { getHomePath } from '@/lib/mode'
import { prisma } from '@/lib/prisma'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Your area · Local Buddies' }

// L-17c Edit home area: where the user is based (their city).
// Not under /local on purpose: travelers who want to become local guides set their city here
// before sending their ID (/verify-id asks for it), and /local is for approved guides.
export default async function HomeAreaPage() {
  const session = await requireSession()
  const [profile, locations] = await Promise.all([
    prisma.userProfile.findUnique({
      where: { userId: session.user.id },
      select: { locationId: true }
    }),
    prisma.location.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, countryCode: true }
    })
  ])
  // The city is saved on the profile, so users set up their profile first.
  if (!profile) redirect(await getHomePath(session.user.id))

  const countries = [...new Set(locations.map(({ countryCode }) => countryCode))]
    .map((code) => ({ code, name: getCountryName(code) }))
    .sort((a, b) => a.name.localeCompare(b.name))
  const isLocalGuide = session.user.localGuideStatus === 'APPROVED'
  return (
    <HomeAreaForm
      locations={locations}
      countries={countries}
      initialLocationId={profile.locationId ?? ''}
      backHref={isLocalGuide ? '/local/profile' : '/verify-id'}
    />
  )
}
