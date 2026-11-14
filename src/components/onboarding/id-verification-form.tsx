'use client'

import { useActionState, useState } from 'react'

import { SelectField } from '@/components/form/select-field'
import { FlowActions, FlowBody } from '@/components/layout/flow-screen'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/form/date-picker'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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

// C-05a ID form. Very simple for now: the frontend team will style it.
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
        <p className="text-sm text-muted-foreground">
          Enter the details exactly as they appear on your ID. Only our team sees them.
        </p>
        <TextField
          name="legalName"
          label="Legal name"
          defaultValue={values.legalName}
          maxLength={LEGAL_NAME_MAX_LENGTH}
          autoComplete="name"
          errors={state.fieldErrors?.legalName}
        />
        <div className="grid gap-1.5">
          <Label htmlFor="dateOfBirth" className="text-sm font-semibold">
            Date of birth
          </Label>
          <DatePicker
            id="dateOfBirth"
            name="dateOfBirth"
            defaultValue={values.dateOfBirth}
            captionLayout="dropdown"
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
        <TextField
          name="idType"
          label="ID type"
          placeholder="e.g. Passport"
          defaultValue={values.idType}
          maxLength={ID_FIELD_MAX_LENGTH}
          errors={state.fieldErrors?.idType}
        />
        <TextField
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

type TextFieldProps = React.ComponentProps<typeof Input> & {
  name: string
  label: string
  errors?: string[]
}

function TextField({ name, label, errors, ...props }: TextFieldProps) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={name} className="text-sm font-semibold">
        {label}
      </Label>
      <Input
        id={name}
        name={name}
        aria-invalid={Boolean(errors)}
        aria-describedby={errors ? `${name}-error` : undefined}
        {...props}
      />
      {errors ? (
        <p id={`${name}-error`} role="alert" className="text-sm text-destructive">
          {errors[0]}
        </p>
      ) : null}
    </div>
  )
}

// SelectField greys out its text when it has no `value`, so we keep the choice in state.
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
    <SelectField
      name="nationalityCode"
      label="Nationality"
      placeholder="Choose your nationality"
      options={countries.map(({ code, name }) => ({ value: code, label: name }))}
      value={value}
      onChange={(event) => setValue(event.target.value)}
      error={error}
    />
  )
}
