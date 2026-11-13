import type { Metadata } from 'next'
import Link from 'next/link'

import { getLanguageName } from '@/lib/constants/languages'
import { getDisplayName } from '@/lib/display-name'
import { prisma } from '@/lib/prisma'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Discover · Local Buddies' }

// T-11 Discover (list), T-12 Discover (map, ?view=map)
// For now: every local guide. Filters (location, languages) come later.
export default async function DiscoverPage() {
  const session = await requireSession()

  const localGuides = await prisma.user.findMany({
    // Only approved, active local guides show up in Discover.
    where: { localGuideStatus: 'APPROVED', status: 'ACTIVE', id: { not: session.user.id } },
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
          location: { select: { name: true } }
        }
      }
    }
  })

  return (
    <>
      <h1 className="text-2xl font-bold">Discover</h1>
      {localGuides.length === 0 ? (
        <p className="text-sm text-muted-foreground">No local guides yet.</p>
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
                    <span className="text-sm">{guide.profile.location?.name ?? 'No location'}</span>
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
