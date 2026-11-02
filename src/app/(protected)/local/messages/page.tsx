import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Messages · Local Buddies' }

// L-10 Chat list
export default async function LocalChatListPage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">Messages</h1>
}
