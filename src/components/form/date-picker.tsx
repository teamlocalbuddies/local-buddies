'use client'

import { useState } from 'react'
import { format, isValid, parse } from 'date-fns'
import { CalendarDays, ChevronDown } from 'lucide-react'

import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

const VALUE_FORMAT = 'yyyy-MM-dd'

type DatePickerProps = {
  id?: string
  name?: string
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  min?: string
  max?: string
  placeholder?: string
  displayFormat?: string
  captionLayout?: 'label' | 'dropdown'
  required?: boolean
  disabled?: boolean
  className?: string
  'aria-invalid'?: boolean
  'aria-describedby'?: string
}

function toDate(value?: string) {
  if (!value) return undefined
  const date = parse(value, VALUE_FORMAT, new Date())
  return isValid(date) ? date : undefined
}

export function DatePicker({
  id,
  name,
  value,
  defaultValue = '',
  onChange,
  min,
  max,
  placeholder = 'Pick a date',
  displayFormat = 'MMM d, yyyy',
  captionLayout = 'label',
  required,
  disabled,
  className,
  ...aria
}: DatePickerProps) {
  const [open, setOpen] = useState(false)
  const [innerValue, setInnerValue] = useState(defaultValue)
  const current = value ?? innerValue
  const selected = toDate(current)
  const minDate = toDate(min)
  const maxDate = toDate(max)

  function select(date?: Date) {
    const next = date ? format(date, VALUE_FORMAT) : ''
    if (value === undefined) setInnerValue(next)
    onChange?.(next)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        id={id}
        type="button"
        disabled={disabled}
        aria-invalid={aria['aria-invalid']}
        aria-describedby={aria['aria-describedby']}
        className={cn(
          'flex h-13 w-full min-w-0 items-center gap-1.5 rounded-xl border border-border-strong bg-card px-3.5 text-left text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 aria-invalid:border-destructive',
          className
        )}
      >
        <CalendarDays aria-hidden className="size-5 shrink-0 text-muted-foreground" />
        <span className={cn('flex-1 truncate', !selected && 'text-muted-foreground')}>
          {selected ? format(selected, displayFormat) : placeholder}
        </span>
        <ChevronDown aria-hidden className="size-5 shrink-0 text-muted-foreground" />
      </PopoverTrigger>
      {name ? <input type="hidden" name={name} value={current} required={required} /> : null}
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selected}
          onSelect={select}
          defaultMonth={selected ?? minDate ?? maxDate}
          captionLayout={captionLayout}
          startMonth={captionLayout === 'dropdown' ? new Date(1920, 0) : undefined}
          endMonth={captionLayout === 'dropdown' ? (maxDate ?? new Date()) : undefined}
          disabled={[
            ...(minDate ? [{ before: minDate }] : []),
            ...(maxDate ? [{ after: maxDate }] : [])
          ]}
        />
      </PopoverContent>
    </Popover>
  )
}
