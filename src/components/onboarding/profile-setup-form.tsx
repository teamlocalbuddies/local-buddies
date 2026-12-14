'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { Globe, Info, MapPin } from 'lucide-react'
import { z } from 'zod'

import { LocalGuideCard } from '@/components/discover/local-guide-card'
import { ComboboxField } from '@/components/form/combobox-field'
import { SelectField } from '@/components/form/select-field'
import { FlowActions, FlowBody, FlowScreen } from '@/components/layout/flow-screen'
import { MeetupCard } from '@/components/meetups/meetup-card'
import { ChoiceChips } from '@/components/onboarding/choice-chips'
import { StepProgress } from '@/components/onboarding/step-progress'
import {
  appendAvatar,
  AvatarPicker,
  revokeAvatarUrl,
  type AvatarChoice
} from '@/components/profile/avatar-picker'
import { ProfileFields } from '@/components/profile/profile-fields'
import { SpecialtyField } from '@/components/profile/specialty-field'
import { Button } from '@/components/ui/button'
import type { AvatarCode } from '@/lib/constants/avatars'
import type { Mode } from '@/lib/constants/modes'
import { getInterestLabels, INTERESTS, MIN_INTERESTS } from '@/lib/constants/profile-options'
import type { LocationOption, ProfileDraft, ProfileOptions } from '@/lib/types/onboarding'
import { birthDateSchema } from '@/lib/validations/onboarding'
import { interestCodesSchema, profileSchema, specialtySchema } from '@/lib/validations/profile'
import type { ProfileFormState } from '@/server/actions/profile'

type Step = 'details' | 'area' | 'interests' | 'avatar' | 'preview'
type SetupState = ProfileFormState & { interestError?: string; specialtyError?: string }

const STEPS: Record<Mode, Step[]> = {
  traveler: ['details', 'interests', 'avatar', 'preview'],
  local: ['details', 'area', 'interests', 'avatar', 'preview']
}

const TITLES: Record<Step, string> = {
  details: 'Your profile',
  area: 'Your area',
  interests: 'Interests',
  avatar: 'Choose your avatar',
  preview: 'Preview'
}

type ProfileSetupFormProps = {
  options: ProfileOptions
  mode: Mode
  name: string
  defaultAvatarCode: AvatarCode
  locations?: LocationOption[]
  action: (previous: ProfileFormState, data: FormData) => Promise<ProfileFormState>
}

export function ProfileSetupForm({
  options,
  mode,
  name,
  defaultAvatarCode,
  locations = [],
  action
}: ProfileSetupFormProps) {
  const local = mode === 'local'
  const steps = STEPS[mode]
  const [step, setStep] = useState<Step>('details')
  const [draft, setDraft] = useState<ProfileDraft>({
    name,
    nationalityCode: '',
    nativeLanguageCodes: [],
    learningLanguageCodes: [],
    bio: '',
    dateOfBirth: '',
    locationId: '',
    interestCodes: [],
    specialty: ''
  })
  const [avatar, setAvatar] = useState<AvatarChoice>({
    kind: 'character',
    code: defaultAvatarCode
  })
  const [locationCountry, setLocationCountry] = useState('')
  const locationCountries = options.countries.filter(({ code }) =>
    locations.some(({ countryCode }) => countryCode === code)
  )
  const countryLocations = locations.filter(({ countryCode }) => countryCode === locationCountry)
  const form = useRef<HTMLFormElement>(null)
  const stepIndex = steps.indexOf(step)

  function update<K extends keyof ProfileDraft>(field: K, value: ProfileDraft[K]) {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  function goBack() {
    setStep(steps[stepIndex - 1])
  }

  function profileErrors(): ProfileFormState['fieldErrors'] {
    const parsed = profileSchema.safeParse({
      ...draft,
      dateOfBirth: draft.dateOfBirth || undefined
    })
    const errors: ProfileFormState['fieldErrors'] = parsed.success
      ? {}
      : z.flattenError(parsed.error).fieldErrors
    delete errors.interestCodes
    delete errors.locationId
    delete errors.name
    delete errors.specialty
    if (!birthDateSchema.safeParse(draft.dateOfBirth).success)
      errors.dateOfBirth = ['Enter your date of birth in the past.']
    return Object.keys(errors).length ? errors : undefined
  }

  const [state, formAction, pending] = useActionState<SetupState, FormData>(async (previous) => {
    if (step === 'details') {
      const fieldErrors = profileErrors()
      if (fieldErrors) return { fieldErrors }
    }
    if (step === 'area' && !draft.locationId) {
      return { fieldErrors: { locationId: ['Choose your city.'] } }
    }
    if (step === 'interests') {
      const interests = interestCodesSchema.safeParse(draft.interestCodes)
      const specialty = local ? specialtySchema.safeParse(draft.specialty) : null
      if (!interests.success || (specialty && !specialty.success)) {
        return {
          interestError: interests.error?.issues[0].message,
          specialtyError: specialty?.error?.issues[0].message
        }
      }
    }
    if (step !== 'preview') {
      setStep(steps[stepIndex + 1])
      return {}
    }

    const data = new FormData()
    for (const key of ['nationalityCode', 'bio', 'dateOfBirth'] as const) data.set(key, draft[key])
    draft.nativeLanguageCodes.forEach((code) => data.append('nativeLanguageCodes', code))
    draft.learningLanguageCodes.forEach((code) => data.append('learningLanguageCodes', code))
    draft.interestCodes.forEach((code) => data.append('interestCodes', code))
    if (local) {
      data.set('locationId', draft.locationId)
      data.set('specialty', draft.specialty)
    }
    appendAvatar(data, avatar)
    const next = await action(previous, data)
    if (next.avatarError) setStep('avatar')
    else if (next.fieldErrors?.interestCodes || next.fieldErrors?.specialty) {
      setStep('interests')
      return {
        ...next,
        interestError: next.fieldErrors.interestCodes?.[0],
        specialtyError: next.fieldErrors.specialty?.[0]
      }
    } else if (next.fieldErrors) setStep(next.fieldErrors.locationId && local ? 'area' : 'details')
    return next
  }, {})

  useEffect(() => {
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [state])
  useEffect(() => () => revokeAvatarUrl(avatar), [avatar])

  const languageName = (code: string) =>
    options.languages.find((language) => language.code === code)?.name ?? code
  const countryName =
    options.countries.find(({ code }) => code === draft.nationalityCode)?.name ?? ''

  return (
    <form
      ref={form}
      action={formAction}
      noValidate
      onResetCapture={(event) => {
        // Keep controlled inputs and Radix selections after step changes or server errors.
        event.preventDefault()
        event.stopPropagation()
      }}
      className="flex flex-1 flex-col"
    >
      <fieldset disabled={pending} className="contents">
        <FlowScreen
          title={step === 'details' && local ? 'Local profile' : TITLES[step]}
          titleClassName="text-lg font-semibold"
          backHref={step === 'details' ? '/onboarding/mode' : undefined}
          onBack={step === 'details' ? undefined : goBack}
          headerAside={
            <span className="text-sm font-semibold text-muted-foreground">
              {stepIndex + 1} / {steps.length}
            </span>
          }
        >
          <FlowBody className="justify-start gap-3.5 pt-4">
            <StepProgress step={stepIndex + 1} total={steps.length} />
            {step === 'details' ? (
              <>
                <h1 className="sr-only">{local ? 'Local profile' : TITLES.details}</h1>
                <ProfileFields
                  options={options}
                  values={draft}
                  onChange={(key, value) => setDraft((current) => ({ ...current, [key]: value }))}
                  errors={state.fieldErrors}
                  showDateOfBirth
                />
              </>
            ) : step === 'area' ? (
              <>
                <h1 className="text-2xl font-bold">Where can you show travelers around?</h1>
                <p className="text-base text-secondary-text">Pick your country, then your city.</p>
                <SelectField
                  name="locationCountry"
                  label="Country"
                  placeholder="Choose your country"
                  leadingIcon={Globe}
                  value={locationCountry}
                  options={locationCountries.map(({ code, name }) => ({
                    value: code,
                    label: name
                  }))}
                  onValueChange={(code) => {
                    setLocationCountry(code)
                    update('locationId', '')
                  }}
                />
                <ComboboxField
                  name="locationId"
                  label="City"
                  placeholder={locationCountry ? 'Choose your city' : 'Choose a country first'}
                  leadingIcon={MapPin}
                  disabled={!locationCountry}
                  value={draft.locationId}
                  options={countryLocations.map(({ id, name }) => ({ value: id, label: name }))}
                  onValueChange={(id) => update('locationId', id)}
                  hint="Choose from the list of supported cities."
                  error={state.fieldErrors?.locationId?.[0]}
                />
                {!locations.length ? (
                  <p role="status" className="text-sm text-secondary-text">
                    No supported cities are available yet.
                  </p>
                ) : null}
                <div className="flex items-center gap-2.5 rounded-xl bg-primary-subtle px-3.5 py-3 text-primary">
                  <Info className="size-4.5 shrink-0" />
                  <p className="text-sm">Travelers find you by city.</p>
                </div>
              </>
            ) : step === 'interests' ? (
              <>
                <h1 className="text-2xl font-bold">
                  {local ? 'What do you love to share?' : 'What are you into?'}
                </h1>
                <p className="text-base text-secondary-text">
                  Pick at least {MIN_INTERESTS}. They show on your profile so{' '}
                  {local ? 'travelers' : 'locals'} can see what you have in common.
                </p>
                <ChoiceChips
                  label="Interests"
                  options={INTERESTS}
                  selected={draft.interestCodes}
                  onChange={(values) => update('interestCodes', values)}
                />
                <p aria-live="polite" className="text-xs font-medium text-muted-foreground">
                  {draft.interestCodes.length} selected
                </p>
                {state.interestError ? (
                  <p role="alert" className="text-sm text-destructive">
                    {state.interestError}
                  </p>
                ) : null}
                {local ? (
                  <SpecialtyField
                    value={draft.specialty}
                    onChange={(value) => update('specialty', value)}
                    locationName={locations.find(({ id }) => id === draft.locationId)?.name}
                    error={state.specialtyError}
                    className="mt-2"
                  />
                ) : null}
              </>
            ) : step === 'avatar' ? (
              <>
                <h1 className="sr-only">{TITLES.avatar}</h1>
                <AvatarPicker
                  value={avatar}
                  onChange={setAvatar}
                  fallbackCode={defaultAvatarCode}
                  error={state.avatarError}
                />
              </>
            ) : (
              <>
                <h1 className="text-2xl font-bold">Your profile card</h1>
                <p className="text-base text-secondary-text">
                  This is how {local ? 'travelers' : 'locals'} will see you.
                </p>
                <div inert>
                  {local ? (
                    <LocalGuideCard
                      href="#"
                      name={draft.name}
                      photoUrl={avatar.kind === 'photo' ? avatar.url : null}
                      character={avatar.kind === 'character' ? avatar.code : defaultAvatarCode}
                      isVerified={false}
                      rating={null}
                      reviewCount={0}
                      badges={[]}
                      nativeLanguages={draft.nativeLanguageCodes.map(languageName)}
                      learningLanguages={draft.learningLanguageCodes.map(languageName)}
                      interests={getInterestLabels(draft.interestCodes)}
                    />
                  ) : (
                    <MeetupCard
                      href="#"
                      name={draft.name}
                      photoUrl={avatar.kind === 'photo' ? avatar.url : null}
                      character={avatar.kind === 'character' ? avatar.code : defaultAvatarCode}
                      city={countryName ? `${countryName} · Traveler` : 'Traveler'}
                      when="Your trip dates"
                      chip={
                        <span className="shrink-0 rounded-full bg-cta-subtle px-2.5 py-1 text-xs font-medium text-cta-text">
                          New
                        </span>
                      }
                    />
                  )}
                </div>
              </>
            )}
          </FlowBody>
          <FlowActions>
            <Button type="submit" variant="cta" size="xl" isLoading={pending}>
              {step === 'preview' ? 'Save' : 'Next'}
            </Button>
            {step === 'preview' ? (
              <Button type="button" variant="outline" size="xl" onClick={() => setStep('details')}>
                Edit
              </Button>
            ) : null}
          </FlowActions>
        </FlowScreen>
      </fieldset>
    </form>
  )
}
