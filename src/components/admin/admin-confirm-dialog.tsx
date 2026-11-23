'use client'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'

type AdminConfirmDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: React.ReactNode
  confirmLabel: string
  variant?: 'cta' | 'destructive'
  action: (formData: FormData) => void
  pending: boolean
  error?: string
  children?: React.ReactNode
  triggerRef?: React.RefObject<HTMLButtonElement | null>
}

export function AdminConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  variant = 'cta',
  action,
  pending,
  error,
  children,
  triggerRef
}: AdminConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!pending) onOpenChange(next)
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="gap-4 rounded-2xl p-6 sm:max-w-[440px]"
        onCloseAutoFocus={(event) => {
          if (triggerRef?.current) {
            event.preventDefault()
            triggerRef.current.focus()
          }
        }}
      >
        <DialogTitle className="text-base leading-6 font-semibold">{title}</DialogTitle>
        <DialogDescription className="text-sm font-normal text-secondary-text">
          {description}
        </DialogDescription>
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
        <form action={action} className="grid grid-cols-2 gap-2">
          {children}
          <Button
            type="button"
            variant="outline"
            className="h-11 rounded-xl text-base font-bold"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant={variant}
            className="h-11 rounded-xl text-base font-bold"
            isLoading={pending}
          >
            {confirmLabel}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
