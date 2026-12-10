import type { LucideIcon } from 'lucide-react'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

type FormFieldProps = React.ComponentProps<typeof Input> & {
  label: string
  name: string
  icon?: LucideIcon
  errors?: string[]
  trailing?: React.ReactNode
}

export function FormField({
  label,
  name,
  icon: Icon,
  errors,
  trailing,
  className,
  ...inputProps
}: FormFieldProps) {
  const errorId = `${name}-error`

  return (
    <div className="grid gap-1.5">
      <Label htmlFor={name} className="leading-5 font-semibold">
        {label}
      </Label>
      <div className="relative">
        {Icon ? (
          <Icon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground"
          />
        ) : null}
        <Input
          id={name}
          name={name}
          aria-invalid={errors?.length ? true : undefined}
          aria-describedby={errors?.length ? errorId : undefined}
          className={cn(
            'h-13 rounded-xl border-border-strong bg-card px-3.5 text-base md:text-base',
            Icon && 'pl-11',
            trailing && 'pr-12',
            className
          )}
          {...inputProps}
        />
        {trailing ? (
          <div className="absolute top-1/2 right-1.5 -translate-y-1/2">{trailing}</div>
        ) : null}
      </div>
      {errors?.length ? (
        <p id={errorId} className="text-sm text-destructive">
          {errors[0]}
        </p>
      ) : null}
    </div>
  )
}
