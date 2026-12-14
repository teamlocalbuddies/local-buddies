'use client'

import type { LucideIcon } from 'lucide-react'

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList
} from '@/components/ui/combobox'
import { InputGroupAddon } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'

export type ComboboxOption = { value: string; label: string }

type ComboboxFieldProps = {
  label: string
  name: string
  placeholder: string
  options: ComboboxOption[]
  value: string
  onValueChange: (value: string) => void
  error?: string
  hint?: string
  leadingIcon?: LucideIcon
  disabled?: boolean
}

export function ComboboxField({
  label,
  name,
  placeholder,
  options,
  value,
  onValueChange,
  error,
  hint,
  leadingIcon: LeadingIcon,
  disabled
}: ComboboxFieldProps) {
  const selected = options.find((option) => option.value === value) ?? null

  return (
    <div className="grid gap-1.5">
      <Label htmlFor={name} className="text-sm leading-5 font-semibold">
        {label}
      </Label>
      <input type="hidden" name={name} value={value} />
      <Combobox
        items={options}
        value={selected}
        onValueChange={(option: ComboboxOption | null) => onValueChange(option?.value ?? '')}
        itemToStringLabel={(option: ComboboxOption) => option.label}
        isItemEqualToValue={(a: ComboboxOption, b: ComboboxOption) => a.value === b.value}
        disabled={disabled}
      >
        <ComboboxInput
          id={name}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : hint ? `${name}-hint` : undefined}
          className="h-13 w-full rounded-xl border-border-strong bg-card pl-1"
        >
          {LeadingIcon ? (
            <InputGroupAddon>
              <LeadingIcon className="size-5 text-foreground" />
            </InputGroupAddon>
          ) : null}
        </ComboboxInput>
        <ComboboxContent>
          <ComboboxEmpty>No results.</ComboboxEmpty>
          <ComboboxList>
            {(option: ComboboxOption) => (
              <ComboboxItem key={option.value} value={option} className="py-2 text-base">
                {option.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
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
