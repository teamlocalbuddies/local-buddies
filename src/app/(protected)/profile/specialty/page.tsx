import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { SpecialtyForm } from '@/components/profile/specialty-form'
import { getHomePath } from '@/lib/mode'
import { prisma } from '@/lib/prisma'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Your specialty · Local Buddies' }

export default async function SpecialtyPage() {
  const session = await requireSession()
  const profile = await prisma.userProfile.findUnique({
    where: { userId: session.user.id },
    select: { specialty: true, location: { select: { name: true } } }
  })
  if (!profile) redirect(await getHomePath(session.user.id))

  const isLocalGuide = session.user.localGuideStatus === 'APPROVED'
  return (
    <SpecialtyForm
      initialSpecialty={profile.specialty ?? ''}
      locationName={profile.location?.name ?? null}
      backHref={isLocalGuide ? '/local/profile' : '/verify-id'}
    />
  )
}
