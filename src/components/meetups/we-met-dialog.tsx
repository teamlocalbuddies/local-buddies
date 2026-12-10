'use client'

import { useState } from 'react'
import { UserCheck } from 'lucide-react'

import { PromptDialog } from '@/components/layout/prompt-dialog'
import { Button } from '@/components/ui/button'
import { useShowOnce } from '@/hooks/use-show-once'
import { STORAGE_KEYS } from '@/lib/constants/storage-keys'

type WeMetDialogProps = {
  action: () => Promise<void>
  meetupId: string
  otherName: string
  className?: string
}

// T-18b / L-13b: opens by itself once after the meetup time, and again from the "We met!" button.
export function WeMetDialog({ action, meetupId, otherName, className }: WeMetDialogProps) {
  const autoOpen = useShowOnce(STORAGE_KEYS.weMetPromptSeen(meetupId))
  const [openedByButton, setOpenedByButton] = useState(false)

  function close() {
    autoOpen.close()
    setOpenedByButton(false)
  }

  return (
    <>
      <Button variant="cta" size="xl" className={className} onClick={() => setOpenedByButton(true)}>
        We met!
      </Button>
      <PromptDialog
        open={autoOpen.open || openedByButton}
        onOpenChange={(isOpen) => !isOpen && close()}
        icon={<UserCheck aria-hidden />}
        title={`Did you meet ${otherName}?`}
        description="Tap “We met!” once you’ve met. Both of you need to confirm."
      >
        <p className="w-full rounded-xl bg-primary-subtle p-3.5 text-left text-sm text-secondary-text">
          Your meetup counts only when you both confirm. Then you can earn badges and leave reviews.
        </p>
        <form action={action} className="grid w-full">
          <Button type="submit" variant="cta" size="xl">
            We met!
          </Button>
        </form>
        <Button variant="ghost" className="text-primary" onClick={close}>
          Not yet
        </Button>
      </PromptDialog>
    </>
  )
}
