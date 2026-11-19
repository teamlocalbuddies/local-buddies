'use client'

import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'

type PromptDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  icon: React.ReactNode
  title: React.ReactNode
  description: React.ReactNode
  // Extra content and the buttons, below the description.
  children: React.ReactNode
}

// Centered modal with a round icon, a title and a description (T-18b, T-18e, C-06a–d…).
// Each dialog decides when it opens; this only draws it.
export function PromptDialog({
  open,
  onOpenChange,
  icon,
  title,
  description,
  children
}: PromptDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex flex-col items-center gap-3.5 rounded-3xl p-5 text-center sm:max-w-sm"
      >
        <span className="flex size-17 items-center justify-center rounded-full bg-cta-subtle text-cta-text [&_svg]:size-8">
          {icon}
        </span>
        <DialogTitle className="text-2xl font-bold">{title}</DialogTitle>
        <DialogDescription className="text-base text-secondary-text">
          {description}
        </DialogDescription>
        {children}
      </DialogContent>
    </Dialog>
  )
}
