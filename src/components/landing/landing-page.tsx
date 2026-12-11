import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { DriftWall } from '@/components/landing/drift-wall'
import { LandingIntro } from '@/components/landing/landing-intro'
import { Button } from '@/components/ui/button'
import { STORAGE_KEYS } from '@/lib/constants/storage-keys'

const COUNTRIES = ['japan', 'brazil', 'mexico', 'serbia']

const PHOTOS = [1, 2, 3, 4].flatMap((n) =>
  COUNTRIES.map((country) => ({ image: `/images/landing/${country}_0${n}.jpg` }))
)

// Runs before the intro is painted: hides it for people who already saw it this session
// (or prefer reduced motion), so the page never flashes. Uses the id of <LandingIntro>.
const HIDE_SEEN_INTRO_SCRIPT = `try{if(sessionStorage.getItem('${STORAGE_KEYS.landingIntro}')!==null||matchMedia('(prefers-reduced-motion: reduce)').matches){var s=document.createElement('style');s.textContent='#landing-intro{display:none}';document.head.appendChild(s)}}catch(e){}`

export function LandingPage() {
  return (
    <main className="relative flex-1 overflow-hidden bg-primary-soft">
      <div className="absolute inset-0" aria-hidden="true">
        <DriftWall items={PHOTOS} columns={4} tileWidth={160} tileHeight={110} speed={30} />
      </div>

      <div className="relative flex h-full flex-col items-center justify-center gap-6 px-4">
        <div className="grid gap-2 text-center text-foreground drop-shadow-lg">
          <p className="text-base font-semibold">
            Connect with locals in the country
            <br />
            you want to visit.
          </p>
          <h1 className="text-4xl font-extrabold">Local Buddies</h1>
        </div>
        <Button
          asChild
          variant="outline"
          size="xl"
          className="border border-primary bg-white/40 px-10 text-primary shadow-lg backdrop-blur-md hover:bg-white/60 hover:text-primary"
        >
          <Link href="/login">
            Let&apos;s start
            <ArrowRight data-icon="inline-end" />
          </Link>
        </Button>
      </div>

      <script dangerouslySetInnerHTML={{ __html: HIDE_SEEN_INTRO_SCRIPT }} />
      <LandingIntro />
    </main>
  )
}
