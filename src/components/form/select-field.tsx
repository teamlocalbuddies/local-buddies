import { Label } from '@/components/ui/label'
import { ChevronDown, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

type SelectFieldProps = React.ComponentProps<'select'> & {
  label: string
  name: string
  placeholder: string
  options: { value: string; label: string }[]
  error?: string
  hint?: string
  leadingIcon?: LucideIcon
}

export function SelectField({
  label,
  name,
  placeholder,
  options,
  error,
  hint,
  leadingIcon: LeadingIcon,
  className,
  ...props
}: SelectFieldProps) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={name} className="text-sm leading-5 font-semibold">
        {label}
      </Label>
      <div className="relative">
        {LeadingIcon ? (
          <span className="pointer-events-none absolute top-4 left-3.5">
            <LeadingIcon className="size-5" />
          </span>
        ) : null}
        <select
          id={name}
          name={name}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : hint ? `${name}-hint` : undefined}
          className={cn(
            'h-13 w-full min-w-0 appearance-none rounded-xl border border-border-strong bg-card px-3.5 pr-11 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 aria-invalid:border-destructive',
            LeadingIcon && 'pl-11',
            !props.value && 'text-muted-foreground',
            className
          )}
          {...props}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute top-4 right-3.5">
          <ChevronDown className="size-5" />
        </span>
      </div>
      {hint ? (
        <p id={`${name}-hint`} className="text-xs font-medium text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${name}-error`} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}
