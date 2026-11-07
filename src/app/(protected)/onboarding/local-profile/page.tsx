import type { Metadata } from 'next'

import { MyProfile } from '@/components/profile/my-profile'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Local profile · Local Buddies' }

// L-02 Local profile, L-03 Home area, L-04 Interests, L-05 Almost live
// Simple version for now: the same form as "My profile", which creates the profile and continues
// to the app (completeProfileSetupAction). The frontend team will replace it with the Figma steps.
export default async function LocalProfileSetupPage() {
  const session = await requireSession()

  return (
    <div className="grid gap-6 px-4 py-6">
      <MyProfile userId={session.user.id} isLocalGuide={session.user.isLocalGuide} onboarding />
    </div>
  )
}
