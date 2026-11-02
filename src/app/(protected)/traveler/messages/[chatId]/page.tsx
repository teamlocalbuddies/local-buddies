import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Chat · Local Buddies' }

// T-16 Chat room
export default async function TravelerChatRoomPage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">Chat</h1>
}
