'use client'

import Link from 'next/link'
import { Star } from 'lucide-react'

import { PromptDialog } from '@/components/layout/prompt-dialog'
import { Button } from '@/components/ui/button'
import { markAsSeen, useShowOnce } from '@/hooks/use-show-once'
import { STORAGE_KEYS } from '@/lib/constants/storage-keys'

type ReviewPromptDialogProps = {
  meetupId: string
  otherName: string
  reviewHref: string
}

// T-18e: opens on a completed meetup until it's closed once.
export function ReviewPromptDialog({ meetupId, otherName, reviewHref }: ReviewPromptDialogProps) {
  const storageKey = STORAGE_KEYS.reviewPromptSeen(meetupId)
  const { open, close } = useShowOnce(storageKey)

  return (
    <PromptDialog
      open={open}
      onOpenChange={(isOpen) => !isOpen && close()}
      icon={<Star aria-hidden />}
      title={`How was your meetup with ${otherName}?`}
      description={`Your review helps others get to know ${otherName} — and lets ${otherName} know how it went. It only takes a minute.`}
    >
      <Button asChild variant="cta" size="xl" className="w-full">
        <Link href={reviewHref} onClick={() => markAsSeen(storageKey)}>
          Write a review
        </Link>
      </Button>
      <Button variant="ghost" className="text-primary" onClick={close}>
        Maybe later
      </Button>
    </PromptDialog>
  )
}
