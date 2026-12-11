import type { Metadata } from 'next'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

import { GuideSearchChat } from '@/components/discover/guide-search-chat'
import { DesignImage } from '@/components/onboarding/design-image'
import { getDiscoverLocation } from '@/lib/discover'
import { startGuideSearch, unavailableStep } from '@/lib/guide-search-chat'
import { isGatewayAvailable } from '@/lib/llm-gateway'
import { requireSession } from '@/lib/session'
import { EMPTY_GUIDE_SEARCH_SLOTS } from '@/lib/validations/guide-search'

export const metadata: Metadata = { title: 'Ask Local Buddy · Local Buddies' }

export default async function AskLocalBuddyPage() {
  await requireSession()
  const [available, { country }] = await Promise.all([isGatewayAvailable(), getDiscoverLocation()])

  const header = (
    <header className="sticky top-0 z-10 flex items-center gap-2 border-b bg-card px-3 py-2.5">
      <Link href="/traveler/discover" aria-label="Back" className="text-primary">
        <ChevronLeft className="size-6" />
      </Link>
      <DesignImage name="mascot" size={36} />
      <div className="grid">
        <p className="text-base font-semibold">Local Buddy</p>
        <p className="text-xs font-medium text-muted-foreground">Finds local guides for you</p>
      </div>
    </header>
  )

  const initial = available
    ? await startGuideSearch(country)
    : unavailableStep({ slots: EMPTY_GUIDE_SEARCH_SLOTS, askedForMore: false })
  return <GuideSearchChat header={header} initial={initial} />
}
