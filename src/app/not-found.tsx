import type { Metadata } from 'next'
import Link from 'next/link'

import { SiteHeader } from '@/components/layout/site-header'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = { title: 'Page not found · Local Buddies' }

export default function NotFound() {
  return (
    <>
      <SiteHeader variant="landing" />
      <div
        id="landing-content"
        className="mx-auto grid w-full max-w-md flex-1 content-center justify-items-center gap-3 px-4 py-12 text-center"
      >
        <p className="text-3xl font-extrabold text-primary">404</p>
        <h1 className="text-2xl font-bold">We couldn&apos;t find this page</h1>
        <p className="text-base text-secondary-text">
          The link may be broken, or the page may have moved.
        </p>
        <Button asChild variant="cta" size="xl" className="mt-3 w-full">
          <Link href="/">Go to the home page</Link>
        </Button>
      </div>
    </>
  )
}
