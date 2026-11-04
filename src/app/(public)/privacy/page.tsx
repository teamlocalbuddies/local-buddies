import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Privacy Policy · Local Buddies' }

export default function PrivacyPage() {
  return (
    <div className="grid max-w-2xl gap-4">
      <h1 className="text-2xl font-bold">Privacy Policy</h1>
      <p className="text-muted-foreground">Coming soon.</p>
    </div>
  )
}
