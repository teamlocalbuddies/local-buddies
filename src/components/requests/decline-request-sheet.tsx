'use client'

import { useState } from 'react'
import { Check } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { DECLINE_NOTES } from '@/lib/validations/meetup'

type DeclineRequestSheetProps = {
  action: (formData: FormData) => Promise<void>
  travelerName: string
  defaultOpen?: boolean
}

export function DeclineRequestSheet({
  action,
  travelerName,
  defaultOpen = false
}: DeclineRequestSheetProps) {
  const [note, setNote] = useState<string | null>(null)

  return (
    <Sheet defaultOpen={defaultOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="xl" className="border-2 border-primary text-primary">
          Decline
        </Button>
      </SheetTrigger>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="mx-auto w-full gap-3.5 rounded-t-3xl px-4 pt-2.5 pb-6 sm:max-w-md"
      >
        <div aria-hidden className="mx-auto h-1.25 w-10 rounded-full bg-border-strong" />
        <SheetHeader className="gap-3.5 p-0">
          <SheetTitle className="text-xl font-bold">Decline this request?</SheetTitle>
          <SheetDescription className="text-sm text-secondary-text">
            {travelerName} will be notified by email.
          </SheetDescription>
        </SheetHeader>
        <form action={action} className="grid gap-3.5">
          <fieldset className="grid gap-3.5">
            <legend className="mb-3.5 text-sm font-semibold">Add a quick note (optional)</legend>
            <div className="flex flex-wrap gap-2">
              {DECLINE_NOTES.map((option) => {
                const selected = note === option
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setNote(selected ? null : option)}
                    className={cn(
                      'flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                      selected
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'bg-card text-foreground'
                    )}
                  >
                    {selected ? <Check aria-hidden className="size-4" /> : null}
                    {option}
                  </button>
                )
              })}
            </div>
          </fieldset>
          <input type="hidden" name="note" value={note ?? ''} />
          <Button
            type="submit"
            size="xl"
            className="bg-destructive text-primary-foreground hover:bg-destructive/90"
          >
            Decline request
          </Button>
          <SheetClose asChild>
            <Button type="button" variant="ghost" size="xl" className="text-primary">
              Cancel
            </Button>
          </SheetClose>
        </form>
      </SheetContent>
    </Sheet>
  )
}
