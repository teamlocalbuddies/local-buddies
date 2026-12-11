'use client'

import { useActionState, useState } from 'react'

import { FormField } from '@/components/form/form-field'
import { ComboboxField } from '@/components/form/combobox-field'
import { SelectField } from '@/components/form/select-field'
import { FlowActions, FlowBody } from '@/components/layout/flow-screen'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/form/date-picker'
import { Label } from '@/components/ui/label'
import { getLatestBirthDate } from '@/lib/age'
import { ID_TYPE_HINT, ID_TYPES } from '@/lib/constants/id-types'
import { ID_FIELD_MAX_LENGTH, LEGAL_NAME_MAX_LENGTH } from '@/lib/validations/id-verification'
import {
  submitIdVerificationAction,
  type IdVerificationFormState
} from '@/server/actions/id-verification'

type IdVerificationFormProps = {
  // Country names are built on the server (see AGENTS.md → Countries and languages).
  countries: { code: string; name: string }[]
  // Prefilled from the user's earlier ID details (when applying again) or from their profile.
  defaults: {
    legalName: string
    dateOfBirth: string
    nationalityCode: string
    idType: string
    idNumber: string
  }
  heading?: string
  // Shown above the fields, e.g. the admin's rejection reason when applying again.
  children?: React.ReactNode
}

// C-05a ID form.
export function IdVerificationForm({
  countries,
  defaults,
  heading = 'Verify your ID',
  children
}: IdVerificationFormProps) {
  const [state, formAction, pending] = useActionState<IdVerificationFormState, FormData>(
    submitIdVerificationAction,
    {}
  )
  const values = state.values ?? defaults

  return (
    // The key re-creates the form after an error, so it shows what the user typed.
    <form
      key={JSON.stringify(values)}
      action={formAction}
      className="flex flex-1 flex-col"
      noValidate
    >
      <FlowBody heading={heading} className="justify-start">
        {children}
        <p className="text-sm text-secondary-text">
          Enter the details exactly as they appear on your ID. Only our team sees them.
        </p>
        <FormField
          name="legalName"
          label="Legal name"
          defaultValue={values.legalName}
          maxLength={LEGAL_NAME_MAX_LENGTH}
          autoComplete="name"
          errors={state.fieldErrors?.legalName}
        />
        <div className="grid gap-1.5">
          <Label htmlFor="dateOfBirth" className="leading-5 font-semibold">
            Date of birth
          </Label>
          <DatePicker
            id="dateOfBirth"
            name="dateOfBirth"
            defaultValue={values.dateOfBirth}
            captionLayout="dropdown"
            max={getLatestBirthDate()}
            aria-invalid={Boolean(state.fieldErrors?.dateOfBirth)}
            aria-describedby={state.fieldErrors?.dateOfBirth ? 'dateOfBirth-error' : undefined}
          />
          {state.fieldErrors?.dateOfBirth ? (
            <p id="dateOfBirth-error" role="alert" className="text-sm text-destructive">
              {state.fieldErrors.dateOfBirth[0]}
            </p>
          ) : null}
        </div>
        <NationalitySelect
          countries={countries}
          defaultValue={values.nationalityCode}
          error={state.fieldErrors?.nationalityCode?.[0]}
        />
        <SelectField
          name="idType"
          label="ID type"
          placeholder="Choose your ID type"
          options={[...ID_TYPES]}
          defaultValue={values.idType}
          hint={ID_TYPE_HINT}
          error={state.fieldErrors?.idType?.[0]}
        />
        <FormField
          name="idNumber"
          label="ID number"
          defaultValue={values.idNumber}
          maxLength={ID_FIELD_MAX_LENGTH}
          errors={state.fieldErrors?.idNumber}
        />
      </FlowBody>
      <FlowActions>
        <Button type="submit" variant="cta" size="xl" isLoading={pending}>
          Submit
        </Button>
      </FlowActions>
    </form>
  )
}

function NationalitySelect({
  countries,
  defaultValue,
  error
}: {
  countries: IdVerificationFormProps['countries']
  defaultValue: string
  error?: string
}) {
  const [value, setValue] = useState(defaultValue)

  return (
    <ComboboxField
      name="nationalityCode"
      label="Nationality"
      placeholder="Choose your nationality"
      searchPlaceholder="Search countries…"
      options={countries.map(({ code, name }) => ({ value: code, label: name }))}
      value={value}
      onValueChange={setValue}
      error={error}
    />
  )
}
