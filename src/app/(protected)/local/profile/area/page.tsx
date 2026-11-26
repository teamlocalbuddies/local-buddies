import type { Metadata } from 'next'

import { HomeAreaForm } from '@/components/profile/home-area-form'
import { prisma } from '@/lib/prisma'
import { requireLocalGuide } from '@/lib/session'

export const metadata: Metadata = { title: 'Your area · Local Buddies' }

// L-17c Edit home area
export default async function HomeAreaPage() {
  const session = await requireLocalGuide()
  const [profile, locations] = await Promise.all([
    prisma.userProfile.findUnique({
      where: { userId: session.user.id },
      select: { locationId: true }
    }),
    prisma.location.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } })
  ])

  return <HomeAreaForm locations={locations} initialLocationId={profile?.locationId ?? ''} />
}
