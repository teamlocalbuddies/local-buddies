'use client'

import { useActionState, useState } from 'react'

import { FlowActions, FlowScreen } from '@/components/layout/flow-screen'
import { SpecialtyField } from '@/components/profile/specialty-field'
import { Button } from '@/components/ui/button'
import { saveSpecialtyAction, type SpecialtyFormState } from '@/server/actions/profile'

type SpecialtyFormProps = {
  initialSpecialty: string
  locationName: string | null
  backHref: string
}

export function SpecialtyForm({ initialSpecialty, locationName, backHref }: SpecialtyFormProps) {
  const [state, formAction, pending] = useActionState<SpecialtyFormState, FormData>(
    saveSpecialtyAction,
    {}
  )
  const [specialty, setSpecialty] = useState(initialSpecialty)

  return (
    <FlowScreen title="Your specialty" titleClassName="text-lg font-semibold" backHref={backHref}>
      <form action={formAction} className="flex flex-1 flex-col" noValidate>
        <div className="mx-auto grid w-full max-w-md flex-1 content-start gap-4 px-4 py-4">
          <h1 className="text-2xl font-bold">What can you show travelers?</h1>
          <p className="text-base text-secondary-text">
            Travelers ask Local Buddy for guides, and it suggests the ones whose specialty matches.
          </p>
          <SpecialtyField
            value={specialty}
            onChange={setSpecialty}
            locationName={locationName}
            error={state.fieldErrors?.specialty?.[0]}
          />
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
