import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Choose mode · Local Buddies' }

// C-03 Choose mode
export default async function ChooseModePage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">Choose mode</h1>
}
