import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Terms of Service · Local Buddies' }

export default function TermsPage() {
  return (
    <div className="grid max-w-2xl gap-4">
      <h1 className="text-2xl font-bold">Terms of Service</h1>
      <p className="text-muted-foreground">Coming soon.</p>
    </div>
  )
}
