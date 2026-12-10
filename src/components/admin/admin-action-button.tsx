'use client'

import { useActionState, useRef, useState } from 'react'

import { AdminConfirmDialog } from '@/components/admin/admin-confirm-dialog'
import { Button } from '@/components/ui/button'

type AdminActionButtonProps = {
  action: () => Promise<{ error?: string } | void>
  label: string
  title: string
  description: string
  variant?: 'cta' | 'destructive'
  className?: string
}

export function AdminActionButton({
  action,
  label,
  title,
  description,
  variant = 'cta',
  className
}: AdminActionButtonProps) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [state, formAction, pending] = useActionState<{ error?: string }, FormData>(async () => {
    try {
      const result = await action()
      if (result?.error) return { error: result.error }
      setOpen(false)
      return {}
    } catch {
      return { error: 'The change could not be saved. Please try again.' }
    }
  }, {})

  return (
    <>
      <Button
        ref={triggerRef}
        type="button"
        variant={variant}
        className={className}
        onClick={() => setOpen(true)}
        disabled={pending}
      >
        {label}
      </Button>
      <AdminConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={title}
        description={description}
        confirmLabel={label}
        variant={variant}
        action={formAction}
        pending={pending}
        error={state.error}
        triggerRef={triggerRef}
      />
    </>
  )
}
