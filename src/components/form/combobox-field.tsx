'use client'

import { useState } from 'react'
import { ChevronDown, type LucideIcon } from 'lucide-react'

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '@/components/ui/command'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

type ComboboxFieldProps = {
  label: string
  name: string
  placeholder: string
  searchPlaceholder?: string
  options: { value: string; label: string }[]
  value: string
  onValueChange: (value: string) => void
  submitValue?: boolean
  error?: string
  hint?: string
  leadingIcon?: LucideIcon
  disabled?: boolean
}

export function ComboboxField({
  label,
  name,
  placeholder,
  searchPlaceholder = 'Search…',
  options,
  value,
  onValueChange,
  submitValue = true,
  error,
  hint,
  leadingIcon: LeadingIcon,
  disabled
}: ComboboxFieldProps) {
  const [open, setOpen] = useState(false)
  const selected = options.find((option) => option.value === value)

  return (
    <div className="grid gap-1.5">
      <Label htmlFor={name} className="text-sm leading-5 font-semibold">
        {label}
      </Label>
      {submitValue ? <input type="hidden" name={name} value={value} /> : null}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            id={name}
            type="button"
            role="combobox"
            aria-expanded={open}
            aria-controls={`${name}-listbox`}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${name}-error` : hint ? `${name}-hint` : undefined}
            disabled={disabled}
            className={cn(
              'relative flex h-13 w-full min-w-0 items-center rounded-xl border border-border-strong bg-card px-3.5 pr-11 text-left text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 aria-invalid:border-destructive',
              LeadingIcon && 'pl-11',
              !selected && 'text-muted-foreground'
            )}
          >
            {LeadingIcon ? (
              <LeadingIcon className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-foreground" />
            ) : null}
            <span className="truncate">{selected?.label ?? placeholder}</span>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-5 -translate-y-1/2 text-foreground" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-(--radix-popover-trigger-width) p-0">
          <Command>
            <CommandInput placeholder={searchPlaceholder} />
            <CommandList id={`${name}-listbox`}>
              <CommandEmpty>No results.</CommandEmpty>
              <CommandGroup>
                {options.map((option) => (
                  <CommandItem
                    key={option.value}
                    value={option.label}
                    keywords={[option.value]}
                    data-checked={option.value === value}
                    onSelect={() => {
                      onValueChange(option.value)
                      setOpen(false)
                    }}
                    className="py-2 text-base"
                  >
                    {option.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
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
