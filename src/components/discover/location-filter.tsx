'use client'

import { useRef } from 'react'

type LocationFilterProps = {
  // Only countries that have at least one location. Names are built on the server.
  countries: { code: string; name: string }[]
  locations: { id: string; name: string; countryCode: string }[]
  country?: string
  locationId?: string
}

// Discover filters: pick a country first, then one of its locations. It's a plain GET form, so
// the filters live in the URL (?country=CA&location=...). It submits as soon as a select changes.
export function LocationFilter({ countries, locations, country, locationId }: LocationFilterProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const locationsInCountry = locations.filter((location) => location.countryCode === country)

  return (
    <form ref={formRef} className="flex flex-wrap gap-2">
      <select
        name="country"
        defaultValue={country ?? ''}
        aria-label="Country"
        className="h-9 rounded-md border bg-background px-2 text-sm"
        onChange={(event) => {
          // A new country: forget the location (it belongs to the old country).
          const locationSelect = event.currentTarget.form?.elements.namedItem('location')
          if (locationSelect instanceof HTMLSelectElement) locationSelect.value = ''
          formRef.current?.requestSubmit()
        }}
      >
        <option value="">All countries</option>
        {countries.map((option) => (
          <option key={option.code} value={option.code}>
            {option.name}
          </option>
        ))}
      </select>
      {/* key: re-create the select when the country changes, so it shows the right default. */}
      <select
        key={country ?? ''}
        name="location"
        defaultValue={locationId ?? ''}
        aria-label="Location"
        disabled={!country}
        className="h-9 rounded-md border bg-background px-2 text-sm disabled:opacity-50"
        onChange={() => formRef.current?.requestSubmit()}
      >
        <option value="">{country ? 'All locations' : 'Choose a country first'}</option>
        {locationsInCountry.map((location) => (
          <option key={location.id} value={location.id}>
            {location.name}
          </option>
        ))}
      </select>
      {/* Works without JavaScript too. */}
      <noscript>
        <button type="submit">Filter</button>
      </noscript>
    </form>
  )
}
