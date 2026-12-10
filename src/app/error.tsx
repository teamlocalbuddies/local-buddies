'use client'

import { useEffect } from 'react'
import Link from 'next/link'

import { Button } from '@/components/ui/button'

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="mx-auto grid w-full max-w-md gap-4 px-4 py-12 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="text-base text-muted-foreground">Check your connection and try again.</p>
      <Button type="button" variant="cta" size="xl" onClick={() => retry()}>
        Try again
      </Button>
      <Button asChild variant="outline" size="xl">
        <Link href="/">Go home</Link>
      </Button>
    </main>
  )
}
