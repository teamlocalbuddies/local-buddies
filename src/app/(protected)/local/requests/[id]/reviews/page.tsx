import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { FlowScreen } from '@/components/layout/flow-screen'
import { ReviewsList } from '@/components/reviews/reviews-list'
import { getDisplayName } from '@/lib/display-name'
import { getMeetupDetail } from '@/lib/meetups'
import { getReviewsReceived, getReviewStats } from '@/lib/reviews'
import { requireLocalGuide } from '@/lib/session'

export const metadata: Metadata = { title: 'Reviews · Local Buddies' }

// L-07a Traveler reviews: what other local guides said about the traveler who sent this request.
export default async function TravelerReviewsPage({
  params
}: PageProps<'/local/requests/[id]/reviews'>) {
  const session = await requireLocalGuide()
  const { id } = await params

  // Only the local guide who received the request can see the traveler's reviews from here.
  const meetup = await getMeetupDetail({
    meetupId: id,
    userId: session.user.id,
    role: 'localGuide'
  })
  if (!meetup) notFound()

  const traveler = meetup.traveler
  const name = getDisplayName(traveler)
  const [stats, reviews] = await Promise.all([
    getReviewStats(traveler.id),
    getReviewsReceived(traveler.id)
  ])

  return (
    <FlowScreen
      title={`Reviews of ${name}`}
      titleClassName="text-lg font-semibold"
      backHref={`/local/requests/${meetup.id}`}
    >
      <div className="mx-auto grid w-full max-w-2xl content-start px-4 pt-4 pb-6">
        <ReviewsList stats={stats} reviews={reviews} emptyText={`${name} has no reviews yet.`} />
      </div>
    </FlowScreen>
  )
}
