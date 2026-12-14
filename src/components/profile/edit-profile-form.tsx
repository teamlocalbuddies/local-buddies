'use client'

import { useActionState, useState } from 'react'
import Link from 'next/link'
import { Camera } from 'lucide-react'

import { FlowActions, FlowScreen } from '@/components/layout/flow-screen'
import { ChoiceChips } from '@/components/onboarding/choice-chips'
import { ProfileFields } from '@/components/profile/profile-fields'
import { ProfilePhoto } from '@/components/profile/profile-photo'
import { SpecialtyField } from '@/components/profile/specialty-field'
import { Button } from '@/components/ui/button'
import type { AvatarCode } from '@/lib/constants/avatars'
import type { LanguageCode } from '@/lib/constants/languages'
import { INTERESTS, MIN_INTERESTS, type InterestCode } from '@/lib/constants/profile-options'
import type { ProfileFieldValues, ProfileOptions } from '@/lib/types/onboarding'
import { saveProfileAction, type ProfileFormState } from '@/server/actions/profile'

type EditProfileFormProps = {
  options: ProfileOptions
  backHref: string
  character: AvatarCode
  // UserProfile.photoUrl (null = no photo yet).
  photoUrl: string | null
  // Local guides must keep a city: it's sent unchanged (edited on L-17c).
  locationId: string | null
  locationName: string | null
  specialty: string | null
  initialValues: {
    name: string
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
  photoUrl,
  locationId,
  locationName,
  specialty: initialSpecialty,
  initialValues,
  initialInterests
}: EditProfileFormProps) {
  const [draft, setDraft] = useState<ProfileFieldValues>({ ...initialValues, dateOfBirth: '' })
  const [interests, setInterests] = useState(initialInterests)
  const [specialty, setSpecialty] = useState(initialSpecialty)
  const [editingInterests, setEditingInterests] = useState(false)

  const [state, formAction, pending] = useActionState<ProfileFormState, FormData>(
    async (previous) => {
      const data = new FormData()
      data.set('name', draft.name)
      data.set('nationalityCode', draft.nationalityCode)
      data.set('bio', draft.bio)
      draft.nativeLanguageCodes.forEach((code) => data.append('nativeLanguageCodes', code))
      draft.learningLanguageCodes.forEach((code) => data.append('learningLanguageCodes', code))
      interests.forEach((code) => data.append('interestCodes', code))
      if (locationId) data.set('locationId', locationId)
      if (specialty !== null) data.set('specialty', specialty)
      return saveProfileAction(previous, data)
    },
    {}
  )
  const errors = state.fieldErrors

  function update<K extends keyof ProfileFieldValues>(key: K, value: ProfileFieldValues[K]) {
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
            <ProfilePhoto photoUrl={photoUrl} character={character} size={64} />
            <Link
              href="/profile/edit-avatar"
              className="flex items-center gap-2 text-base font-bold text-primary"
            >
              <Camera aria-hidden className="size-5" />
              Edit avatar
            </Link>
          </div>

          <ProfileFields
            showName
            options={options}
            values={draft}
            onChange={update}
            errors={errors}
          >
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
            {specialty !== null ? (
              <SpecialtyField
                value={specialty}
                onChange={setSpecialty}
                locationName={locationName}
                error={errors?.specialty?.[0]}
              />
            ) : null}
          </ProfileFields>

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
