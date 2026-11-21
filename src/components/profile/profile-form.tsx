'use client'

import { useActionState } from 'react'

import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/form/date-picker'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { INTERESTS, MIN_INTERESTS } from '@/lib/constants/profile-options'
import { BIO_MAX_LENGTH, DISPLAY_NAME_MAX_LENGTH } from '@/lib/validations/profile'
import type { ProfileFormState } from '@/server/actions/profile'

type ProfileValues = NonNullable<ProfileFormState['values']>
type Option = { code: string; name: string }

type ProfileFormProps = {
  // saveProfileAction (My profile pages) or completeProfileSetupAction (onboarding).
  action: (prev: ProfileFormState, formData: FormData) => Promise<ProfileFormState>
  submitLabel: string
  // COUNTRIES and LANGUAGES, passed from the Server Component. Names come from Intl.DisplayNames,
  // which can differ between Node and the browser, so building them only on the server avoids
  // hydration errors.
  countries: Option[]
  languages: Option[]
  // Places a local guide can be based in. Empty for travelers: the location field is hidden.
  locations: { id: string; name: string }[]
  // Current profile from the database (empty strings/lists if there's no profile yet).
  initialValues: ProfileValues
  // True when the user has no profile yet: creating one also needs a date of birth.
  needsDateOfBirth: boolean
}

// "My profile" form, shared by /traveler/profile and /local/profile.
export function ProfileForm({
  action,
  submitLabel,
  countries,
  languages,
  locations,
  initialValues,
  needsDateOfBirth
}: ProfileFormProps) {
  const [state, formAction, pending] = useActionState(action, {})
  // After an error, show what the user typed; otherwise the saved values from the database.
  const values = state.values ?? initialValues
  const errors = state.fieldErrors

  // React resets the form after every submit, and a reset puts each <select> back on the option
  // it was first rendered with. Changing the key re-creates the form with the current values, so
  // the dropdowns keep the user's choice after an error and show the saved value after a save.
  return (
    <form key={JSON.stringify(values)} action={formAction} className="grid gap-5" noValidate>
      <div className="grid gap-1.5">
        <Label htmlFor="displayName">Display name</Label>
        <Input
          id="displayName"
          name="displayName"
          maxLength={DISPLAY_NAME_MAX_LENGTH}
          defaultValue={values.displayName}
        />
        <FieldError errors={errors?.displayName} />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="bio">Bio</Label>
        <Textarea
          id="bio"
          name="bio"
          rows={4}
          maxLength={BIO_MAX_LENGTH}
          placeholder="A few words about you and what you like to do"
          defaultValue={values.bio}
        />
        <FieldError errors={errors?.bio} />
      </div>

      {locations.length > 0 ? (
        <div className="grid gap-1.5">
          <Label htmlFor="locationId">Where you are based</Label>
          <select
            id="locationId"
            name="locationId"
            defaultValue={values.locationId}
            className="h-9 rounded-md border bg-background px-2 text-sm"
          >
            <option value="">Choose a city…</option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
          </select>
          <FieldError errors={errors?.locationId} />
        </div>
      ) : null}

      <div className="grid gap-1.5">
        <Label htmlFor="nationalityCode">Nationality</Label>
        <select
          id="nationalityCode"
          name="nationalityCode"
          defaultValue={values.nationalityCode}
          className="h-9 rounded-md border bg-background px-2 text-sm"
        >
          <option value="">Choose a country…</option>
          {countries.map((country) => (
            <option key={country.code} value={country.code}>
              {country.name}
            </option>
          ))}
        </select>
        <FieldError errors={errors?.nationalityCode} />
      </div>

      {needsDateOfBirth ? (
        <div className="grid gap-1.5">
          <Label htmlFor="dateOfBirth">Date of birth</Label>
          <DatePicker
            id="dateOfBirth"
            name="dateOfBirth"
            defaultValue={values.dateOfBirth}
            captionLayout="dropdown"
            aria-invalid={Boolean(errors?.dateOfBirth)}
          />
          <FieldError errors={errors?.dateOfBirth} />
        </div>
      ) : null}

      <CheckboxList
        name="nativeLanguageCodes"
        legend="Native languages"
        options={languages}
        selected={values.nativeLanguageCodes}
        errors={errors?.nativeLanguageCodes}
      />
      <CheckboxList
        name="learningLanguageCodes"
        legend="Languages I'm learning"
        options={languages}
        selected={values.learningLanguageCodes}
        errors={errors?.learningLanguageCodes}
      />

      <CheckboxList
        name="interestCodes"
        legend={`Interests (at least ${MIN_INTERESTS})`}
        options={INTERESTS.map(({ value, label }) => ({ code: value, name: label }))}
        selected={values.interestCodes}
        errors={errors?.interestCodes}
      />

      {state.saved ? (
        <p role="status" className="text-sm">
          Profile saved.
        </p>
      ) : null}
      <Button type="submit" variant="cta" isLoading={pending}>
        {submitLabel}
      </Button>
    </form>
  )
}

type CheckboxListProps = {
  name: 'nativeLanguageCodes' | 'learningLanguageCodes' | 'interestCodes'
  legend: string
  options: Option[]
  selected: string[]
  errors?: string[]
}

// Every option as a checkbox, in a scrollable box. Checked boxes are sent as a list.
function CheckboxList({ name, legend, options, selected, errors }: CheckboxListProps) {
  return (
    <fieldset className="grid gap-1.5">
      <legend className="mb-1.5 text-sm font-semibold">{legend}</legend>
      <div className="grid max-h-48 grid-cols-2 gap-x-3 gap-y-1 overflow-y-auto rounded-md border p-3">
        {options.map((option) => (
          <label key={option.code} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name={name}
              value={option.code}
              defaultChecked={selected.includes(option.code)}
            />
            {option.name}
          </label>
        ))}
      </div>
      <FieldError errors={errors} />
    </fieldset>
  )
}

function FieldError({ errors }: { errors?: string[] }) {
  return errors?.length ? <p className="text-sm text-destructive">{errors[0]}</p> : null
}
