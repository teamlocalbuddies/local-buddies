import Image from 'next/image'
import Link from 'next/link'
import { Compass, House, Sparkles } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

const MODES = [
  {
    title: 'As a Traveler',
    description: 'Find locals who share your interests and discover authentic spots.',
    icon: Compass
  },
  {
    title: 'As a Local',
    description: 'Show travelers your city, practice languages and make friends worldwide.',
    icon: House
  }
]

const STEPS = [
  { title: 'Pick a city', description: 'Vancouver, Toronto and more to come' },
  {
    title: 'Match by interests and language',
    description: 'See who shares what you love.'
  },
  { title: 'Meet up in person', description: 'Explore together and swap languages.' }
]

export function LandingPage() {
  return (
    <>
      <section
        id="landing-content"
        tabIndex={-1}
        aria-labelledby="landing-title"
        className="bg-primary outline-none"
      >
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-6 py-10 sm:flex-row-reverse sm:justify-between sm:gap-12 sm:px-8 sm:py-16">
          <div className="flex size-37.5 shrink-0 items-center justify-center rounded-full bg-primary-hover">
            <Image
              src="/images/landing/hero.svg"
              width={120}
              height={120}
              alt="Local Buddies mascot"
              preload
            />
          </div>
          <div className="contents sm:flex sm:max-w-xl sm:flex-col sm:items-start sm:gap-4">
            <h1
              id="landing-title"
              className="w-full text-center text-3xl font-extrabold text-primary-foreground sm:text-left"
            >
              Meet locals who share your interests
            </h1>
            <p className="w-full text-center text-base text-primary-soft sm:text-left">
              Find verified locals at your destination, swap languages and discover places only
              locals know.
            </p>
            <Button asChild variant="cta" size="xl" className="w-full sm:w-auto">
              <Link href="/signup">Get started — it&apos;s free</Link>
            </Button>
            <p className="w-full text-center text-xs font-medium text-primary-soft sm:text-left">
              No payments in the app. Ever.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl sm:px-4">
        <section aria-labelledby="landing-modes" className="grid gap-3 px-4 pt-8 pb-2 sm:pt-12">
          <h2 id="landing-modes" className="text-xl font-bold">
            Two ways to use Local Buddies
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {MODES.map(({ title, description, icon: Icon }) => (
              <Card
                key={title}
                className="flex-row items-center gap-3.5 rounded-2xl border p-4 ring-0"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-subtle text-primary">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <div className="grid min-w-0 gap-1">
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className="text-sm text-secondary-text">{description}</p>
                </div>
              </Card>
            ))}
          </div>
          <p className="text-center text-xs font-medium text-muted-foreground">
            One account — switch modes anytime.
          </p>
        </section>

        <section aria-labelledby="landing-steps" className="grid gap-3.5 px-4 pt-8 pb-2 sm:pt-12">
          <h2 id="landing-steps" className="text-xl font-bold">
            How it works
          </h2>
          <ol className="grid gap-3.5 sm:grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] sm:gap-6">
            {STEPS.map(({ title, description }, index) => (
              <li key={title} className="flex items-center gap-3.5">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-cta text-lg font-semibold text-cta-foreground"
                >
                  {index + 1}
                </span>
                <div className="grid min-w-0 gap-0.5">
                  <h3 className="text-base font-semibold">{title}</h3>
                  <p className="text-sm text-secondary-text">{description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="landing-badges" className="px-4 pt-8 pb-2 sm:pt-12">
          <Card className="gap-2.5 rounded-2xl border border-cta bg-cta-subtle p-4 text-cta-text ring-0 sm:p-6">
            <div className="flex items-center gap-2.5">
              <Sparkles className="size-6 shrink-0" aria-hidden="true" />
              <h2 id="landing-badges" className="text-lg font-semibold">
                Earn badges as you explore
              </h2>
            </div>
            <p className="text-sm">
              Collect badges for the countries you visit, the people you meet and every completed
              meetup. They show on your profile.
            </p>
            <div className="flex gap-2.5" role="group" aria-label="Achievement badges">
              {['bronze', 'silver', 'gold'].map((kind) => (
                <Image
                  key={kind}
                  src={`/images/landing/badge-${kind}.svg`}
                  width={36}
                  height={36}
                  alt={`${kind[0].toUpperCase() + kind.slice(1)} badge`}
                />
              ))}
            </div>
          </Card>
        </section>

        <section
          aria-labelledby="landing-signup"
          className="grid justify-items-center gap-3 px-4 py-8 sm:py-12"
        >
          <h2 id="landing-signup" className="w-full text-center text-xl font-bold">
            Ready to meet your first local?
          </h2>
          <Button asChild variant="cta" size="xl" className="w-full sm:max-w-sm">
            <Link href="/signup">Get started</Link>
          </Button>
          <p className="text-center text-sm text-primary">
            Already have an account?{' '}
            <Link
              href="/login"
              className="rounded underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              Log in
            </Link>
          </p>
        </section>
      </div>

      <footer className="grid justify-items-center gap-1.5 border-t bg-card px-4 pt-5 pb-7 text-xs font-medium">
        <nav aria-label="Legal" className="flex gap-1 text-secondary-text">
          <Link
            href="/terms"
            className="rounded underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Terms
          </Link>
          <span aria-hidden="true">·</span>
          <Link
            href="/privacy"
            className="rounded underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Privacy
          </Link>
        </nav>
        <p className="text-center text-muted-foreground">
          © {new Date().getFullYear()} Local Buddies
        </p>
      </footer>
    </>
  )
}
