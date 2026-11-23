import type { Metadata } from 'next'

import { LandingPage } from '@/components/landing/landing-page'
import { SiteHeader } from '@/components/layout/site-header'

export const metadata: Metadata = {
  title: 'Local Buddies · Meet locals who share your interests',
  description:
    'Find verified locals at your destination, swap languages and discover places only locals know.'
}

// The landing route has full-width sections; other public pages keep their existing layout.
export default function HomePage() {
  return (
    <>
      <SiteHeader variant="landing" />
      <LandingPage />
    </>
  )
}
