'use client'

import type { LucideIcon } from 'lucide-react'

import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

type SelectFieldProps = {
  label: string
  name: string
  placeholder: string
  options: { value: string; label: string }[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  required?: boolean
  disabled?: boolean
  error?: string
  hint?: string
  leadingIcon?: LucideIcon
}

export function SelectField({
  label,
  name,
  placeholder,
  options,
  value,
  defaultValue,
  onValueChange,
  required,
  disabled,
  error,
  hint,
  leadingIcon: LeadingIcon
}: SelectFieldProps) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={name} className="text-sm leading-5 font-semibold">
        {label}
      </Label>
      <Select
        name={name}
        value={value === undefined ? undefined : value || undefined}
        defaultValue={defaultValue || undefined}
        onValueChange={onValueChange}
        required={required}
        disabled={disabled}
      >
        <SelectTrigger
          id={name}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : hint ? `${name}-hint` : undefined}
          className={cn(
            'relative w-full rounded-xl border-border-strong bg-card px-3.5 text-base data-[size=default]:h-13',
            LeadingIcon && 'pl-11'
          )}
        >
          {LeadingIcon ? (
            <LeadingIcon className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-foreground" />
          ) : null}
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} className="py-2 text-base">
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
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
