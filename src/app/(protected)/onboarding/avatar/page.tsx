import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AvatarSetup } from '@/components/onboarding/avatar-setup'
import { getMode, MODE_HOME_PATHS, MODE_ONBOARDING_PATHS } from '@/lib/mode'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Avatar · Local Buddies' }

// C-04 Avatar intro, C-04a Choose character, C-04b Avatar ready
export default async function AvatarSetupPage() {
  await requireSession()
  const mode = await getMode()
  if (!mode) redirect('/onboarding/mode')

  return <AvatarSetup backHref={MODE_ONBOARDING_PATHS[mode]} continueHref={MODE_HOME_PATHS[mode]} />
}
