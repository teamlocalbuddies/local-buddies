'use client'

import { Eye, EyeOff, Lock } from 'lucide-react'
import { useState } from 'react'

import { FormField } from '@/components/form/form-field'
import { Button } from '@/components/ui/button'

type PasswordFieldProps = Omit<React.ComponentProps<typeof FormField>, 'type' | 'icon' | 'trailing'>

export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)

  return (
    <FormField
      {...props}
      type={visible ? 'text' : 'password'}
      icon={Lock}
      trailing={
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          onClick={() => setVisible((v) => !v)}
          className="text-muted-foreground"
        >
          {visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
        </Button>
      }
    />
  )
}
