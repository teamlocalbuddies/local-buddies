'use client'

import type { ComboboxOption } from '@/components/form/combobox-field'
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor
} from '@/components/ui/combobox'
import { Label } from '@/components/ui/label'

type MultiComboboxFieldProps = {
  label: string
  name: string
  placeholder: string
  options: ComboboxOption[]
  value: string[]
  onValueChange: (value: string[]) => void
  error?: string
  hint?: string
  disabled?: boolean
}

export function MultiComboboxField({
  label,
  name,
  placeholder,
  options,
  value,
  onValueChange,
  error,
  hint,
  disabled
}: MultiComboboxFieldProps) {
  const anchor = useComboboxAnchor()
  const selected = value.flatMap((code) => options.filter((option) => option.value === code))

  return (
    <div className="grid gap-1.5">
      <Label htmlFor={name} className="text-sm leading-5 font-semibold">
        {label}
      </Label>
      <Combobox
        multiple
        items={options}
        value={selected}
        onValueChange={(next: ComboboxOption[]) =>
          onValueChange(next.map((option) => option.value))
        }
        itemToStringLabel={(option: ComboboxOption) => option.label}
        isItemEqualToValue={(a: ComboboxOption, b: ComboboxOption) => a.value === b.value}
        disabled={disabled}
      >
        <ComboboxChips
          ref={anchor}
          className="min-h-13 gap-1.5 rounded-xl border-border-strong bg-card px-3.5 py-2 text-base has-data-[slot=combobox-chip]:px-2"
        >
          <ComboboxValue>
            {(items: ComboboxOption[]) =>
              items.map((option) => (
                <ComboboxChip
                  key={option.value}
                  className="h-8 rounded-full bg-primary pl-3 text-sm font-semibold text-primary-foreground"
                >
                  {option.label}
                </ComboboxChip>
              ))
            }
          </ComboboxValue>
          <ComboboxChipsInput
            id={name}
            placeholder={selected.length ? '' : placeholder}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${name}-error` : hint ? `${name}-hint` : undefined}
            className="h-8 bg-transparent placeholder:text-muted-foreground"
          />
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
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
