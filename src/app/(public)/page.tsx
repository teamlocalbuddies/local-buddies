import type { Metadata } from 'next'

import { LandingPage } from '@/components/landing/landing-page'

export const metadata: Metadata = {
  title: 'Local Buddies · Meet locals who share your interests',
  description:
    'Find verified locals at your destination, swap languages and discover places only locals know.'
}

export default function HomePage() {
  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <LandingPage />
    </div>
  )
}
