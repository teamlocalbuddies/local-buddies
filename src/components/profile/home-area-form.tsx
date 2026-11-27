'use client'

import { useActionState, useState } from 'react'
import { MapPin } from 'lucide-react'

import { SelectField } from '@/components/form/select-field'
import { FlowActions, FlowScreen } from '@/components/layout/flow-screen'
import { ChoiceChips } from '@/components/onboarding/choice-chips'
import { Button } from '@/components/ui/button'
import { AREAS_BY_CITY } from '@/lib/constants/profile-options'
import { saveHomeAreaAction, type HomeAreaFormState } from '@/server/actions/profile'

const MAX_AREAS = 3

type HomeAreaFormProps = {
  locations: { id: string; name: string }[]
  initialLocationId: string
  // My profile for local guides, ID verification for users who are still applying.
  backHref: string
}

// L-17c Edit home area. Areas are UI-only for now: only the city is saved.
export function HomeAreaForm({ locations, initialLocationId, backHref }: HomeAreaFormProps) {
  const [state, formAction, pending] = useActionState<HomeAreaFormState, FormData>(
    saveHomeAreaAction,
    {}
  )
  const [locationId, setLocationId] = useState(initialLocationId)
  const [areas, setAreas] = useState<string[]>([])
  const cityName = locations.find((location) => location.id === locationId)?.name ?? ''
  const areaOptions = (AREAS_BY_CITY[cityName] ?? []).map((area) => ({ value: area, label: area }))

  return (
    <FlowScreen title="Your area" titleClassName="text-lg font-semibold" backHref={backHref}>
      <form action={formAction} className="flex flex-1 flex-col" noValidate>
        <div className="mx-auto grid w-full max-w-md flex-1 content-start gap-4 px-4 py-4">
          <h1 className="text-2xl font-bold">Where can you show travelers around?</h1>
          <p className="text-base text-secondary-text">
            Pick your city and the areas you know best.
          </p>
          <SelectField
            name="locationId"
            label="City"
            placeholder="Choose your city"
            leadingIcon={MapPin}
            value={locationId}
            options={locations.map(({ id, name }) => ({ value: id, label: name }))}
            onChange={(event) => {
              setLocationId(event.target.value)
              setAreas([])
            }}
            hint="Choose from the list of supported cities."
            error={state.fieldErrors?.locationId?.[0]}
          />
          {areaOptions.length ? (
            <div className="grid gap-2">
              <span className="text-sm font-semibold">Areas (up to {MAX_AREAS})</span>
              <ChoiceChips
                label="Areas"
                options={areaOptions}
                selected={areas}
                onChange={setAreas}
                max={MAX_AREAS}
              />
              <p className="text-xs font-medium text-muted-foreground">
                {areas.length} / {MAX_AREAS} selected
              </p>
            </div>
          ) : null}
          <p className="text-sm text-secondary-text">Travelers find you by city and area.</p>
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
