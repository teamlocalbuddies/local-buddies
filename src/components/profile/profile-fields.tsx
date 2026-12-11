'use client'

import { UserRound } from 'lucide-react'

import { DatePicker } from '@/components/form/date-picker'
import { FormField } from '@/components/form/form-field'
import { ComboboxField } from '@/components/form/combobox-field'
import { LanguagePicker } from '@/components/onboarding/language-picker'
import { Label } from '@/components/ui/label'
import { getLatestBirthDate } from '@/lib/age'
import type { ProfileFieldValues, ProfileOptions } from '@/lib/types/onboarding'
import { BIO_MAX_LENGTH, NAME_MAX_LENGTH } from '@/lib/validations/profile'
import type { ProfileFormState } from '@/server/actions/profile'

type ProfileFieldsProps = {
  options: ProfileOptions
  values: ProfileFieldValues
  onChange: <K extends keyof ProfileFieldValues>(key: K, value: ProfileFieldValues[K]) => void
  errors?: ProfileFormState['fieldErrors']
  local?: boolean
  showName?: boolean
  showDateOfBirth?: boolean
  children?: React.ReactNode
}

// The profile inputs shared by onboarding (Details) and Edit profile. `children` goes before the bio.
export function ProfileFields({
  options,
  values,
  onChange,
  errors,
  local = false,
  showName = false,
  showDateOfBirth = false,
  children
}: ProfileFieldsProps) {
  return (
    <>
      {showName ? (
        <FormField
          label="Display name"
          name="name"
          icon={UserRound}
          maxLength={NAME_MAX_LENGTH}
          value={values.name}
          onChange={(event) => onChange('name', event.target.value)}
          errors={errors?.name}
        />
      ) : null}
      {showDateOfBirth ? (
        <div className="grid gap-1.5">
          <Label htmlFor="dateOfBirth" className="text-sm font-semibold">
            Date of birth
          </Label>
          <DatePicker
            id="dateOfBirth"
            name="dateOfBirth"
            required
            captionLayout="dropdown"
            max={getLatestBirthDate()}
            value={values.dateOfBirth}
            onChange={(value) => onChange('dateOfBirth', value)}
            aria-invalid={Boolean(errors?.dateOfBirth)}
            aria-describedby={errors?.dateOfBirth ? 'dateOfBirth-error' : undefined}
          />
          {errors?.dateOfBirth ? (
            <p id="dateOfBirth-error" role="alert" className="text-sm text-destructive">
              {errors.dateOfBirth[0]}
            </p>
          ) : null}
        </div>
      ) : null}
      <ComboboxField
        name="nationalityCode"
        label="Nationality"
        placeholder="Choose your nationality"
        searchPlaceholder="Search countries…"
        options={options.countries.map(({ code, name }) => ({ value: code, label: name }))}
        value={values.nationalityCode}
        onValueChange={(value) => onChange('nationalityCode', value)}
        error={errors?.nationalityCode?.[0]}
      />
      <LanguagePicker
        languages={options.languages}
        name="nativeLanguageCodes"
        label="Native language(s)"
        selected={values.nativeLanguageCodes}
        excluded={values.learningLanguageCodes}
        onChange={(codes) => onChange('nativeLanguageCodes', codes)}
        hint="Add all the languages you speak natively."
        error={errors?.nativeLanguageCodes?.[0]}
      />
      <LanguagePicker
        languages={options.languages}
        name="learningLanguageCodes"
        label="Languages I'm learning"
        selected={values.learningLanguageCodes}
        excluded={values.nativeLanguageCodes}
        onChange={(codes) => onChange('learningLanguageCodes', codes)}
        error={errors?.learningLanguageCodes?.[0]}
      />
      {children}
      <div className="grid gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="bio" className="text-sm font-semibold">
            Short bio (optional)
          </Label>
          <span id="bio-count" className="text-xs font-medium text-muted-foreground">
            {values.bio.length} / {BIO_MAX_LENGTH}
          </span>
        </div>
        <textarea
          id="bio"
          name="bio"
          value={values.bio}
          maxLength={BIO_MAX_LENGTH}
          onChange={(event) => onChange('bio', event.target.value)}
          placeholder={
            local
              ? 'Tell travelers what you love about your city…'
              : 'Tell locals a bit about yourself…'
          }
          aria-invalid={Boolean(errors?.bio)}
          aria-describedby={errors?.bio ? 'bio-count bio-error' : 'bio-count'}
          className="h-20 min-h-20 w-full resize-y rounded-xl border border-border-strong bg-card px-3.5 py-3 text-base placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        />
        {errors?.bio ? (
          <p id="bio-error" role="alert" className="text-sm text-destructive">
            {errors.bio[0]}
          </p>
        ) : null}
      </div>
    </>
  )
}
