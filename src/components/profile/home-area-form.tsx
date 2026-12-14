'use client'

import { useActionState, useState } from 'react'
import { Globe, Info, MapPin } from 'lucide-react'

import { ComboboxField } from '@/components/form/combobox-field'
import { SelectField } from '@/components/form/select-field'
import { FlowActions, FlowScreen } from '@/components/layout/flow-screen'
import { Button } from '@/components/ui/button'
import { saveHomeAreaAction, type HomeAreaFormState } from '@/server/actions/profile'

type HomeAreaFormProps = {
  locations: { id: string; name: string; countryCode: string }[]
  countries: { code: string; name: string }[]
  initialLocationId: string
  // My profile for local guides, ID verification for users who are still applying.
  backHref: string
}

// L-17c Edit home area.
export function HomeAreaForm({
  locations,
  countries,
  initialLocationId,
  backHref
}: HomeAreaFormProps) {
  const [state, formAction, pending] = useActionState<HomeAreaFormState, FormData>(
    saveHomeAreaAction,
    {}
  )
  const [locationId, setLocationId] = useState(initialLocationId)
  const [country, setCountry] = useState(
    locations.find(({ id }) => id === initialLocationId)?.countryCode ?? ''
  )
  const countryLocations = locations.filter(({ countryCode }) => countryCode === country)

  return (
    <FlowScreen title="Your area" titleClassName="text-lg font-semibold" backHref={backHref}>
      <form action={formAction} className="flex flex-1 flex-col" noValidate>
        <div className="mx-auto grid w-full max-w-md flex-1 content-start gap-4 px-4 py-4">
          <h1 className="text-2xl font-bold">Where can you show travelers around?</h1>
          <p className="text-base text-secondary-text">Pick your country, then your city.</p>
          <SelectField
            name="locationCountry"
            label="Country"
            placeholder="Choose your country"
            leadingIcon={Globe}
            value={country}
            options={countries.map(({ code, name }) => ({ value: code, label: name }))}
            onValueChange={(code) => {
              setCountry(code)
              setLocationId('')
            }}
          />
          <ComboboxField
            name="locationId"
            label="City"
            placeholder={country ? 'Choose your city' : 'Choose a country first'}
            leadingIcon={MapPin}
            disabled={!country}
            value={locationId}
            options={countryLocations.map(({ id, name }) => ({ value: id, label: name }))}
            onValueChange={setLocationId}
            hint="Choose from the list of supported cities."
            error={state.fieldErrors?.locationId?.[0]}
          />
          <div className="flex items-center gap-2.5 rounded-xl bg-primary-subtle px-3.5 py-3 text-primary">
            <Info className="size-4.5 shrink-0" />
            <p className="text-sm">Travelers find you by city.</p>
          </div>
        </div>
        <FlowActions>
          <Button type="submit" variant="cta" size="xl" isLoading={pending}>
            Save
          </Button>
        </FlowActions>
      </form>
    </FlowScreen>
  )
}
