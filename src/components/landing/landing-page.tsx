import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { DriftWall } from '@/components/landing/drift-wall'
import { Koshy } from '@/components/landing/koshy'
import { LandingIntro } from '@/components/landing/landing-intro'
import { Button } from '@/components/ui/button'

export function LandingPage() {
  return (
    <main className="relative flex-1 overflow-hidden bg-primary-soft">
      <div className="absolute inset-0" aria-hidden="true">
        <DriftWall columns={4} tileWidth={160} tileHeight={110} speed={30} />
      </div>

      <div className="relative flex h-full flex-col items-center justify-center gap-6 px-4">
        <h1 className="max-w-xl text-center text-3xl font-extrabold text-foreground drop-shadow-lg">
          Connect with locals in the country you want to visit.
        </h1>
        <Button
          asChild
          variant="outline"
          size="xl"
          className="border-2 border-primary bg-white/40 px-10 text-primary shadow-lg backdrop-blur-md hover:bg-white/60 hover:text-primary"
        >
          <Link href="/login">
            Let&apos;s start
            <ArrowRight data-icon="inline-end" />
          </Link>
        </Button>
      </div>

      <Koshy delay={1.5} withBubble className="absolute right-4 bottom-0" />
      <LandingIntro />
    </main>
  )
}
