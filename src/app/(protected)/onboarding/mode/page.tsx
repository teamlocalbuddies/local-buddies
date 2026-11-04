import type { Metadata } from 'next'

import { FlowScreen } from '@/components/layout/flow-screen'
import { ChooseModeForm } from '@/components/onboarding/choose-mode-form'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Choose mode · Local Buddies' }

export default async function ChooseModePage() {
  await requireSession()

  return (
    <FlowScreen>
      <ChooseModeForm />
    </FlowScreen>
  )
}
