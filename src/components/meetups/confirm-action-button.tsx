'use client'

import { useState } from 'react'
import { useFormStatus } from 'react-dom'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'

type ConfirmActionButtonProps = {
  action: () => Promise<void>
  title: string
  description: React.ReactNode
  confirmLabel: string
  children: React.ReactNode
  variant?: React.ComponentProps<typeof Button>['variant']
  className?: string
}

export function ConfirmActionButton({
  action,
  title,
  description,
  confirmLabel,
  children,
  variant = 'ghost',
  className
}: ConfirmActionButtonProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button type="button" variant={variant} className={className} onClick={() => setOpen(true)}>
        {children}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent showCloseButton={false} className="gap-4 rounded-2xl p-6 sm:max-w-sm">
          <DialogTitle className="text-lg font-semibold">{title}</DialogTitle>
          <DialogDescription className="text-sm text-secondary-text">
            {description}
          </DialogDescription>
          <form action={action} className="grid grid-cols-2 gap-2">
            <ConfirmButtons confirmLabel={confirmLabel} onBack={() => setOpen(false)} />
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}

function ConfirmButtons({ confirmLabel, onBack }: { confirmLabel: string; onBack: () => void }) {
  const { pending } = useFormStatus()

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="h-11 rounded-xl text-base font-bold"
        disabled={pending}
        onClick={onBack}
      >
        Keep it
      </Button>
      <Button
        type="submit"
        variant="destructive"
        className="h-11 rounded-xl text-base font-bold"
        isLoading={pending}
      >
        {confirmLabel}
      </Button>
    </>
  )
}
