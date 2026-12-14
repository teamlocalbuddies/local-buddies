'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'

import { FilterPicker, type FilterOption } from '@/components/discover/filter-picker'
import { chooseDiscoverLocationAction } from '@/server/actions/discover'

type LocationOption = FilterOption & {
  country: string
  city: string
}

type LocationPickerProps = {
  label: string
  icon: 'globe' | 'pin'
  title: string
  searchPlaceholder: string
  options: LocationOption[]
  selectedValue: string
  /** Where to go after saving, e.g. back to page 1 of the results (keeps the language filter). */
  afterApplyHref: string
}

export function LocationPicker({ options, afterApplyHref, ...props }: LocationPickerProps) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  function apply(value: string) {
    const option = options.find((item) => item.value === value)
    if (!option) return
    const formData = new FormData()
    formData.set('country', option.country)
    formData.set('city', option.city)
    startTransition(async () => {
      // The place is saved in a cookie, so it's remembered on the next visit.
      await chooseDiscoverLocationAction(formData)
      router.replace(afterApplyHref, { scroll: false })
    })
  }

  return <FilterPicker {...props} options={options} pending={pending} onApply={apply} />
}
