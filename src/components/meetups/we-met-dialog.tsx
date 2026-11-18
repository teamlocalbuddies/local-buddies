'use client'

import { UserCheck } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'

type WeMetDialogProps = {
  action: () => Promise<void>
  otherName: string
  className?: string
}

// L-13b: "We met!" first explains that both people confirm, then "Got it" saves it.
export function WeMetDialog({ action, otherName, className }: WeMetDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="cta" size="xl" className={className}>
          We met!
        </Button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="flex flex-col items-center gap-3.5 rounded-3xl p-5 text-center sm:max-w-sm"
      >
        <span className="flex size-17 items-center justify-center rounded-full bg-cta-subtle text-cta-text">
          <UserCheck aria-hidden className="size-8" />
        </span>
        <DialogTitle className="text-2xl font-bold">Tap “We met!” together</DialogTitle>
        <DialogDescription className="text-base text-secondary-text">
          When you meet {otherName}, both of you tap “We met!” on the spot.
        </DialogDescription>
        <p className="w-full rounded-xl bg-primary-subtle p-3.5 text-left text-sm text-secondary-text">
          Your meetup counts only when you both confirm. Then you can earn badges and leave reviews.
        </p>
        <form action={action} className="grid w-full">
          <Button type="submit" variant="cta" size="xl">
            Got it
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
