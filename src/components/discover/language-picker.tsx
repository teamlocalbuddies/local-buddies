'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'

import { FilterPicker, type FilterOption } from '@/components/discover/filter-picker'

type LanguagePickerProps = {
  /** Every option's `href` is the Discover URL with that language (and page 1). */
  options: (FilterOption & { href: string })[]
  selectedValue: string
}

// Unlike the place, the language lives in the URL (?language=pt), so it isn't remembered.
export function LanguagePicker({ options, selectedValue }: LanguagePickerProps) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  function apply(value: string) {
    const option = options.find((item) => item.value === value)
    if (!option) return
    startTransition(() => {
      router.push(option.href, { scroll: false })
    })
  }

  return (
    <FilterPicker
      label="Learning"
      icon="language"
      title="Choose a language"
      searchPlaceholder="Search languages"
      options={options}
      selectedValue={selectedValue}
      pending={pending}
      onApply={apply}
    />
  )
}
