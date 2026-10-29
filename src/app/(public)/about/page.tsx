import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'About us · Local Buddies' }

// Example of a public page: it lives in the (public) group, so its URL is just /about.
export default function AboutPage() {
  return (
    <div className="grid max-w-2xl gap-4">
      <h1 className="text-2xl font-semibold tracking-tight">About us</h1>
      <p className="text-muted-foreground">
        Local Buddies is a term project built by a team of six students for WD301/WD401.
      </p>
      <p className="text-muted-foreground">Replace this text with your team&apos;s story.</p>
    </div>
  )
}
