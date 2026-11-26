'use client'

import { useActionState, useState } from 'react'
import Link from 'next/link'
import { Camera, UserRound } from 'lucide-react'

import { FormField } from '@/components/form/form-field'
import { SelectField } from '@/components/form/select-field'
import { FlowActions, FlowScreen } from '@/components/layout/flow-screen'
import { ChoiceChips } from '@/components/onboarding/choice-chips'
import { DesignImage } from '@/components/onboarding/design-image'
import { LanguagePicker } from '@/components/onboarding/language-picker'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import type { LanguageCode } from '@/lib/constants/languages'
import { INTERESTS, MIN_INTERESTS, type InterestCode } from '@/lib/constants/profile-options'
import type { ProfileOptions } from '@/lib/types/onboarding'
import { BIO_MAX_LENGTH, DISPLAY_NAME_MAX_LENGTH } from '@/lib/validations/profile'
import { saveProfileAction, type ProfileFormState } from '@/server/actions/profile'

type EditProfileFormProps = {
  options: ProfileOptions
  backHref: string
  character: string
  // Local guides must keep a city: it's sent unchanged (edited on L-17c).
  locationId: string | null
  initialValues: {
    displayName: string
    nationalityCode: string
    nativeLanguageCodes: LanguageCode[]
    learningLanguageCodes: LanguageCode[]
    bio: string
  }
  initialInterests: InterestCode[]
}

// C-08 Edit profile, C-08a Edit interests
export function EditProfileForm({
  options,
  backHref,
  character,
  locationId,
  initialValues,
  initialInterests
}: EditProfileFormProps) {
  const [draft, setDraft] = useState(initialValues)
  const [interests, setInterests] = useState(initialInterests)
  const [editingInterests, setEditingInterests] = useState(false)

  const [state, formAction, pending] = useActionState<ProfileFormState, FormData>(
    async (previous) => {
      const data = new FormData()
      data.set('displayName', draft.displayName)
      data.set('nationalityCode', draft.nationalityCode)
      data.set('bio', draft.bio)
      draft.nativeLanguageCodes.forEach((code) => data.append('nativeLanguageCodes', code))
      draft.learningLanguageCodes.forEach((code) => data.append('learningLanguageCodes', code))
      interests.forEach((code) => data.append('interestCodes', code))
      if (locationId) data.set('locationId', locationId)
      return saveProfileAction(previous, data)
    },
    {}
  )
  const errors = state.fieldErrors

  function update<K extends keyof typeof draft>(key: K, value: (typeof draft)[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  if (editingInterests) {
    return (
      <InterestsStep
        initial={interests}
        onBack={() => setEditingInterests(false)}
        onSave={(codes) => {
          setInterests(codes)
          setEditingInterests(false)
        }}
      />
    )
  }

  return (
    <FlowScreen title="Edit profile" titleClassName="text-lg font-semibold" backHref={backHref}>
      <form action={formAction} className="flex flex-1 flex-col" noValidate>
        <div className="mx-auto grid w-full max-w-md flex-1 content-start gap-4 px-4 py-4">
          <div className="flex items-center gap-6">
            <DesignImage name={character} size={64} />
            <Link
              href="/avatar"
              className="flex items-center gap-2 text-base font-bold text-primary"
            >
              <Camera aria-hidden className="size-5" />
              Edit avatar
            </Link>
          </div>

          <FormField
            label="Name"
            name="displayName"
            icon={UserRound}
            maxLength={DISPLAY_NAME_MAX_LENGTH}
            value={draft.displayName}
            onChange={(event) => update('displayName', event.target.value)}
            errors={errors?.displayName}
          />
          <SelectField
            name="nationalityCode"
            label="Nationality"
            placeholder="Choose your nationality"
            options={options.countries.map(({ code, name }) => ({ value: code, label: name }))}
            value={draft.nationalityCode}
            onChange={(event) => update('nationalityCode', event.target.value)}
            error={errors?.nationalityCode?.[0]}
          />
          <LanguagePicker
            languages={options.languages}
            name="nativeLanguageCodes"
            label="Native language(s)"
            selected={draft.nativeLanguageCodes}
            excluded={draft.learningLanguageCodes}
            onChange={(codes) => update('nativeLanguageCodes', codes)}
            hint="Add all the languages you speak natively."
            error={errors?.nativeLanguageCodes?.[0]}
          />
          <LanguagePicker
            languages={options.languages}
            name="learningLanguageCodes"
            label="Languages I'm learning"
            selected={draft.learningLanguageCodes}
            excluded={draft.nativeLanguageCodes}
            onChange={(codes) => update('learningLanguageCodes', codes)}
            error={errors?.learningLanguageCodes?.[0]}
          />

          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">Interests</span>
              <button
                type="button"
                onClick={() => setEditingInterests(true)}
                className="text-sm font-semibold text-primary"
              >
                Edit
              </button>
            </div>
            <ul className="flex flex-wrap gap-2">
              {INTERESTS.filter(({ value }) => interests.includes(value)).map(
                ({ value, label }) => (
                  <li
                    key={value}
                    className="rounded-full border bg-card px-2.5 py-1 text-xs font-medium text-secondary-text"
                  >
                    {label}
                  </li>
                )
              )}
            </ul>
            {errors?.interestCodes ? (
              <p className="text-sm text-destructive">{errors.interestCodes[0]}</p>
            ) : null}
          </div>

          <div className="grid gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="bio" className="text-sm font-semibold">
                Short bio (optional)
              </Label>
              <span id="bio-count" className="text-xs font-medium text-muted-foreground">
                {draft.bio.length} / {BIO_MAX_LENGTH}
              </span>
            </div>
            <textarea
              id="bio"
              name="bio"
              value={draft.bio}
              maxLength={BIO_MAX_LENGTH}
              onChange={(event) => update('bio', event.target.value)}
              aria-invalid={Boolean(errors?.bio)}
              aria-describedby="bio-count"
              className="h-20 min-h-20 w-full resize-y rounded-xl border border-border-strong bg-card px-3.5 py-3 text-base placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            />
            {errors?.bio ? <p className="text-sm text-destructive">{errors.bio[0]}</p> : null}
          </div>

          {errors?.locationId ? (
            <p role="alert" className="text-sm text-destructive">
              Set your area on your profile first.
            </p>
          ) : null}
        </div>

        <FlowActions>
          <Button type="submit" variant="cta" size="xl" isLoading={pending}>
            Save changes
          </Button>
        </FlowActions>
      </form>
    </FlowScreen>
  )
}

function InterestsStep({
  initial,
  onBack,
  onSave
}: {
  initial: InterestCode[]
  onBack: () => void
  onSave: (codes: InterestCode[]) => void
}) {
  const [selected, setSelected] = useState(initial)
  const [error, setError] = useState(false)

  return (
    <FlowScreen title="Interests" titleClassName="text-lg font-semibold" onBack={onBack}>
      <div className="mx-auto grid w-full max-w-md flex-1 content-start gap-4 px-4 py-4">
        <h1 className="text-2xl font-bold">Your interests</h1>
        <p className="text-base text-secondary-text">Pick at least 3. They show on your profile.</p>
        <ChoiceChips
          label="Interests"
          options={INTERESTS}
          selected={selected}
          onChange={(codes) => {
            setSelected(codes)
            setError(false)
          }}
        />
        <p className="text-xs font-medium text-muted-foreground">
          {selected.length} selected · at least {MIN_INTERESTS}
        </p>
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            Choose at least {MIN_INTERESTS} interests.
          </p>
        ) : null}
      </div>
      <FlowActions>
        <Button
          type="button"
          variant="cta"
          size="xl"
          onClick={() => (selected.length < MIN_INTERESTS ? setError(true) : onSave(selected))}
        >
          Save
        </Button>
      </FlowActions>
    </FlowScreen>
  )
}
