import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Chat · Local Buddies' }

// L-11 Chat room
export default async function LocalChatRoomPage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">Chat</h1>
}
