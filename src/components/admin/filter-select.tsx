'use client'

import { useState } from 'react'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'

// Radix items can't have an empty value, so "all" is "all" here and "" in the submitted URL.
const ALL = 'all'

type FilterSelectProps = {
  name: string
  label: string
  allLabel: string
  options: { value: string; label: string }[]
  defaultValue?: string
}

// A filter inside a plain GET form (admin lists): submits `name=value`, or an empty value for "all".
export function FilterSelect({ name, label, allLabel, options, defaultValue }: FilterSelectProps) {
  const [value, setValue] = useState(defaultValue || ALL)

  return (
    <>
      <input type="hidden" name={name} value={value === ALL ? '' : value} />
      <Select value={value} onValueChange={setValue}>
        <SelectTrigger
          aria-label={label}
          className="rounded-xl border-input bg-card px-3 text-sm font-normal data-[size=default]:h-12"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>{allLabel}</SelectItem>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  )
}
