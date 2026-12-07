'use client'

import { useActionState, useState } from 'react'
import { MapPin } from 'lucide-react'

import { SelectField } from '@/components/form/select-field'
import { FlowActions, FlowScreen } from '@/components/layout/flow-screen'
import { Button } from '@/components/ui/button'
import { saveHomeAreaAction, type HomeAreaFormState } from '@/server/actions/profile'

type HomeAreaFormProps = {
  locations: { id: string; name: string }[]
  initialLocationId: string
  // My profile for local guides, ID verification for users who are still applying.
  backHref: string
}

// L-17c Edit home area.
export function HomeAreaForm({ locations, initialLocationId, backHref }: HomeAreaFormProps) {
  const [state, formAction, pending] = useActionState<HomeAreaFormState, FormData>(
    saveHomeAreaAction,
    {}
  )
  const [locationId, setLocationId] = useState(initialLocationId)

  return (
    <FlowScreen title="Your area" titleClassName="text-lg font-semibold" backHref={backHref}>
      <form action={formAction} className="flex flex-1 flex-col" noValidate>
        <div className="mx-auto grid w-full max-w-md flex-1 content-start gap-4 px-4 py-4">
          <h1 className="text-2xl font-bold">Where can you show travelers around?</h1>
          <p className="text-base text-secondary-text">Pick your city.</p>
          <SelectField
            name="locationId"
            label="City"
            placeholder="Choose your city"
            leadingIcon={MapPin}
            value={locationId}
            options={locations.map(({ id, name }) => ({ value: id, label: name }))}
            onChange={(event) => setLocationId(event.target.value)}
            hint="Choose from the list of supported cities."
            error={state.fieldErrors?.locationId?.[0]}
          />
          <p className="text-sm text-secondary-text">Travelers find you by city.</p>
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
