import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Edit profile · Local Buddies' }

// C-08 Edit profile, C-08a Edit interests
export default async function EditProfilePage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">Edit profile</h1>
}
