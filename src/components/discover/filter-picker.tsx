'use client'

import { useState } from 'react'
import { Check, ChevronDown, Globe, Languages, MapPin, Search, X } from 'lucide-react'
import { RadioGroup } from 'radix-ui'

import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'

export type FilterOption = {
  value: string
  label: string
}

type FilterPickerProps = {
  label: string
  icon: 'globe' | 'pin' | 'language'
  title: string
  searchPlaceholder: string
  options: FilterOption[]
  selectedValue: string
  pending: boolean
  /** Called with the chosen value when it differs from `selectedValue`. */
  onApply: (value: string) => void
}

// The Discover filter card + bottom sheet (search, radio list, Apply). It only shows the UI:
// LocationPicker and LanguagePicker decide what Apply does.
export function FilterPicker({
  label,
  icon,
  title,
  searchPlaceholder,
  options,
  selectedValue,
  pending,
  onApply
}: FilterPickerProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [draftValue, setDraftValue] = useState(selectedValue)
  const [shownValue, setShownValue] = useState(selectedValue)

  // Close the sheet once the page shows the new selection (so the spinner stays until then).
  if (shownValue !== selectedValue) {
    setShownValue(selectedValue)
    setOpen(false)
  }

  const TriggerIcon = icon === 'globe' ? Globe : icon === 'pin' ? MapPin : Languages
  const OptionIcon = icon === 'language' ? Languages : MapPin
  const selectedLabel = options.find((option) => option.value === selectedValue)?.label
  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(query.trim().toLowerCase())
  )

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (nextOpen) {
      setQuery('')
      setDraftValue(selectedValue)
    }
  }

  function apply() {
    if (draftValue === selectedValue || !options.some(({ value }) => value === draftValue)) {
      setOpen(false)
      return
    }
    onApply(draftValue)
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger className="flex w-full items-center gap-2.5 rounded-xl border bg-card px-3.5 py-2.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-subtle text-primary">
          <TriggerIcon className="size-4.5" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-xs font-medium text-muted-foreground">{label}</span>
          <span className="truncate text-lg font-semibold">{selectedLabel ?? 'Choose'}</span>
        </span>
        <ChevronDown className="size-5 shrink-0 text-primary" />
      </SheetTrigger>

      <SheetContent
        side="bottom"
        showCloseButton={false}
        aria-describedby={undefined}
        className="mx-auto max-h-[85dvh] max-w-2xl gap-3.5 rounded-t-3xl border-0 bg-card px-4 pt-2.5 pb-6"
      >
        <div aria-hidden className="mx-auto h-1.25 w-10 shrink-0 rounded-full bg-border-strong" />
        <div className="flex items-center">
          <SheetTitle className="flex-1 text-xl font-bold">{title}</SheetTitle>
          <SheetClose
            aria-label="Close"
            className="rounded text-secondary-text outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <X className="size-5.5" />
          </SheetClose>
        </div>

        <label className="flex items-center gap-2.5 rounded-xl border border-border-strong bg-card px-3.5 py-3 focus-within:ring-3 focus-within:ring-ring/50">
          <Search aria-hidden className="size-5 shrink-0 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
          />
        </label>

        <RadioGroup.Root
          aria-label={label}
          value={draftValue}
          onValueChange={setDraftValue}
          className="flex min-h-0 flex-col gap-2 overflow-y-auto"
        >
          {filteredOptions.map(({ value, label: optionLabel }) => {
            const checked = value === draftValue
            return (
              <RadioGroup.Item
                key={value}
                value={value}
                className="flex items-center gap-3 rounded-xl px-1 py-1.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-subtle text-primary',
                    checked && 'bg-primary text-primary-foreground'
                  )}
                >
                  <OptionIcon className="size-4.5" />
                </span>
                <span className="flex-1 text-base font-semibold">{optionLabel}</span>
                {checked ? <Check className="size-5 text-primary" /> : null}
              </RadioGroup.Item>
            )
          })}
          {filteredOptions.length === 0 ? (
            <p className="py-2 text-sm text-muted-foreground">No results.</p>
          ) : null}
        </RadioGroup.Root>

        <Button type="button" variant="cta" size="xl" onClick={apply} isLoading={pending}>
          Apply
        </Button>
      </SheetContent>
    </Sheet>
  )
}
