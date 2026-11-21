'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { Info, MapPin } from 'lucide-react'
import { z } from 'zod'

import { SelectField } from '@/components/form/select-field'
import { FlowActions, FlowBody, FlowScreen } from '@/components/layout/flow-screen'
import { AvatarSetup } from '@/components/onboarding/avatar-setup'
import { ChoiceChips } from '@/components/onboarding/choice-chips'
import { LanguagePicker } from '@/components/onboarding/language-picker'
import { LocalProfileSummary } from '@/components/onboarding/local-profile-summary'
import { PhotoPicker } from '@/components/onboarding/photo-picker'
import { StepProgress } from '@/components/onboarding/step-progress'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/form/date-picker'
import { Label } from '@/components/ui/label'
import type { Mode } from '@/lib/constants/modes'
import { AREAS_BY_CITY, INTERESTS, MIN_INTERESTS } from '@/lib/constants/profile-options'
import type { LocationOption, ProfileDraft, ProfileOptions } from '@/lib/types/onboarding'
import { birthDateSchema } from '@/lib/validations/onboarding'
import { BIO_MAX_LENGTH, interestCodesSchema, profileSchema } from '@/lib/validations/profile'
import type { ProfileFormState } from '@/server/actions/profile'

import { cn } from '@/lib/utils'

type Step = 'details' | 'area' | 'interests' | 'summary' | 'avatar'
type SetupState = ProfileFormState & { interestError?: string }

type ProfileSetupFormProps = {
  options: ProfileOptions
  mode: Mode
  displayName: string
  locations?: LocationOption[]
  action: (previous: ProfileFormState, data: FormData) => Promise<ProfileFormState>
}

export function ProfileSetupForm({
  options,
  mode,
  displayName,
  locations = [],
  action
}: ProfileSetupFormProps) {
  const local = mode === 'local'
  const [step, setStep] = useState<Step>('details')
  const [draft, setDraft] = useState<ProfileDraft>({
    displayName,
    nationalityCode: '',
    nativeLanguageCodes: [],
    learningLanguageCodes: [],
    bio: '',
    dateOfBirth: '',
    locationId: '',
    interestCodes: [],
    areaCodes: []
  })
  const [photoUrl, setPhotoUrl] = useState<string>()
  const form = useRef<HTMLFormElement>(null)
  const city = locations.find(({ id }) => id === draft.locationId)
  const areas = AREAS_BY_CITY[city?.name || ''] || []
  const stepNumber = step === 'details' ? 1 : step === 'area' ? 2 : local ? 3 : 2
  const title =
    step === 'details'
      ? local
        ? 'Local profile'
        : 'Your profile'
      : step === 'area'
        ? 'Your area'
        : 'Interests'

  function update<K extends keyof ProfileDraft>(field: K, value: ProfileDraft[K]) {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  function profileErrors(): ProfileFormState['fieldErrors'] {
    const parsed = profileSchema.safeParse({
      ...draft,
      dateOfBirth: draft.dateOfBirth || undefined
    })
    const errors: ProfileFormState['fieldErrors'] = parsed.success
      ? {}
      : z.flattenError(parsed.error).fieldErrors
    // Interests have their own step (checked there), after this one.
    delete errors.interestCodes
    if (!birthDateSchema.safeParse(draft.dateOfBirth).success)
      errors.dateOfBirth = ['Enter your date of birth in the past.']
    return Object.keys(errors).length ? errors : undefined
  }

  const [state, formAction, pending] = useActionState<SetupState, FormData>(async (previous) => {
    if (step === 'details' || step === 'avatar') {
      const fieldErrors = profileErrors()
      if (fieldErrors) {
        setStep('details')
        return { fieldErrors }
      }
    }
    if (step === 'details') {
      setStep(local ? 'area' : 'interests')
      return {}
    }
    if (step === 'area') {
      if (!draft.locationId) return { fieldErrors: { locationId: ['Choose your city.'] } }
      setStep('interests')
      return {}
    }
    if (step === 'interests') {
      // At least MIN_INTERESTS (the server checks it again when the profile is saved).
      const parsed = interestCodesSchema.safeParse(draft.interestCodes)
      if (!parsed.success) return { interestError: parsed.error.issues[0].message }
      setStep(local ? 'summary' : 'avatar')
      return {}
    }
    // Only the avatar's final Continue submits to Gui's existing action.
    // Do not catch redirect(): Next.js uses it to continue to the mode home page.
    const data = new FormData()
    for (const key of ['displayName', 'nationalityCode', 'bio', 'dateOfBirth'] as const)
      data.set(key, draft[key])
    draft.nativeLanguageCodes.forEach((code) => data.append('nativeLanguageCodes', code))
    draft.learningLanguageCodes.forEach((code) => data.append('learningLanguageCodes', code))
    draft.interestCodes.forEach((code) => data.append('interestCodes', code))
    if (local) data.set('locationId', draft.locationId)
    const next = await action(previous, data)
    if (next.fieldErrors?.interestCodes) {
      setStep('interests')
      return { ...next, interestError: next.fieldErrors.interestCodes[0] }
    }
    if (next.fieldErrors) setStep(next.fieldErrors.locationId && local ? 'area' : 'details')
    return next
  }, {})

  useEffect(() => {
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [state])
  useEffect(
    () => () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl)
    },
    [photoUrl]
  )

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
      <input type="hidden" name="displayName" value={displayName} />
      <fieldset disabled={pending} className="contents">
        {step === 'avatar' ? (
          <AvatarSetup
            backHref={`/onboarding/${mode}-profile`}
            onBack={() => setStep(local ? 'summary' : 'interests')}
            onContinue={() => form.current?.requestSubmit()}
            pending={pending}
          />
        ) : step === 'summary' ? (
          <LocalProfileSummary
            displayName={displayName}
            profile={draft}
            cityLabel={city?.name || ''}
            languages={options.languages}
            photoUrl={photoUrl}
            onBack={() => setStep('interests')}
            onAvatar={() => setStep('avatar')}
          />
        ) : (
          <FlowScreen
            title={title}
            titleClassName="text-lg font-semibold"
            backHref={step === 'details' ? '/onboarding/mode' : undefined}
            onBack={
              step === 'area'
                ? () => setStep('details')
                : step === 'interests'
                  ? () => setStep(local ? 'area' : 'details')
                  : undefined
            }
            headerAside={
              <span className="text-sm font-semibold text-muted-foreground">{stepNumber} / 3</span>
            }
          >
            <FlowBody className="justify-start gap-3.5 pt-4">
              <StepProgress step={stepNumber} />
              {step === 'details' ? (
                <>
                  <h1 className="sr-only">{title}</h1>
                  <PhotoPicker
                    local={local}
                    file={draft.photo}
                    preview={photoUrl}
                    onChange={(file) => {
                      update('photo', file)
                      setPhotoUrl(file ? URL.createObjectURL(file) : undefined)
                    }}
                  />
                  {state.fieldErrors?.displayName ? (
                    <p role="alert" className="text-sm text-destructive">
                      {state.fieldErrors.displayName[0]}
                    </p>
                  ) : null}
                  <div className="grid gap-1.5">
                    <Label htmlFor="dateOfBirth" className="text-sm font-semibold">
                      Date of birth
                    </Label>
                    <DatePicker
                      id="dateOfBirth"
                      name="dateOfBirth"
                      required
                      captionLayout="dropdown"
                      value={draft.dateOfBirth}
                      onChange={(value) => update('dateOfBirth', value)}
                      aria-invalid={Boolean(state.fieldErrors?.dateOfBirth)}
                      aria-describedby={
                        state.fieldErrors?.dateOfBirth ? 'dateOfBirth-error' : undefined
                      }
                      className="h-13 rounded-xl border-border-strong bg-card px-3.5 text-base sm:text-base"
                    />
                    {state.fieldErrors?.dateOfBirth ? (
                      <p id="dateOfBirth-error" role="alert" className="text-sm text-destructive">
                        {state.fieldErrors.dateOfBirth[0]}
                      </p>
                    ) : null}
                  </div>
                  <SelectField
                    name="nationalityCode"
                    label="Nationality"
                    placeholder="Choose your nationality"
                    options={options.countries.map(({ code, name }) => ({
                      value: code,
                      label: name
                    }))}
                    value={draft.nationalityCode}
                    onChange={(event) => update('nationalityCode', event.target.value)}
                    error={state.fieldErrors?.nationalityCode?.[0]}
                  />
                  <LanguagePicker
                    languages={options.languages}
                    name="nativeLanguageCodes"
                    label={local ? 'Native language' : 'Native language(s)'}
                    single={local}
                    selected={draft.nativeLanguageCodes}
                    excluded={draft.learningLanguageCodes}
                    onChange={(codes) => update('nativeLanguageCodes', codes)}
                    hint={local ? undefined : 'Add all the languages you speak natively.'}
                    error={state.fieldErrors?.nativeLanguageCodes?.[0]}
                  />
                  <LanguagePicker
                    languages={options.languages}
                    name="learningLanguageCodes"
                    label="Languages I'm learning"
                    checkChips={local}
                    selected={draft.learningLanguageCodes}
                    excluded={draft.nativeLanguageCodes}
                    onChange={(codes) => update('learningLanguageCodes', codes)}
                    error={state.fieldErrors?.learningLanguageCodes?.[0]}
                  />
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
                      placeholder={
                        local
                          ? 'Tell travelers what you love about your city…'
                          : 'Tell locals a bit about yourself…'
                      }
                      aria-invalid={Boolean(state.fieldErrors?.bio)}
                      aria-describedby={
                        state.fieldErrors?.bio ? 'bio-count bio-error' : 'bio-count'
                      }
                      className={cn(
                        'h-20 min-h-20 w-full resize-y rounded-xl border border-border-strong bg-card px-3.5 py-3 text-base placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
                        local && 'h-22 min-h-22'
                      )}
                    />
                    {state.fieldErrors?.bio ? (
                      <p id="bio-error" role="alert" className="text-sm text-destructive">
                        {state.fieldErrors.bio[0]}
                      </p>
                    ) : null}
                  </div>
                </>
              ) : step === 'area' ? (
                <>
                  <h1 className="text-2xl font-bold">Where can you show travelers around?</h1>
                  <p className="text-base text-secondary-text">
                    Pick your city and the areas you know best.
                  </p>
                  <SelectField
                    name="locationId"
                    label="City"
                    placeholder="Choose your city"
                    leadingIcon={MapPin}
                    required
                    value={draft.locationId}
                    options={locations.map(({ id, name }) => ({ value: id, label: name }))}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        locationId: event.target.value,
                        areaCodes: []
                      }))
                    }
                    hint="Choose from the list of supported cities."
                    error={state.fieldErrors?.locationId?.[0]}
                  />
                  {!locations.length ? (
                    <p role="status" className="text-sm text-secondary-text">
                      No supported cities are available yet.
                    </p>
                  ) : null}
                  <h2 className="text-sm font-semibold">Areas (up to 3)</h2>
                  <ChoiceChips
                    label="Areas"
                    options={areas.map((name) => ({ value: name, label: name }))}
                    selected={draft.areaCodes}
                    onChange={(values) => update('areaCodes', values)}
                    max={3}
                  />
                  {!areas.length ? (
                    <p className="text-sm text-secondary-text">
                      {city
                        ? 'No areas are listed for this city yet.'
                        : 'Choose a city to see its areas.'}
                    </p>
                  ) : null}
                  <p aria-live="polite" className="text-xs font-medium text-muted-foreground">
                    {draft.areaCodes.length} / 3 selected
                  </p>
                  <div className="flex items-center gap-2.5 rounded-xl bg-primary-subtle px-3.5 py-3 text-primary">
                    <Info className="size-4.5 shrink-0" />
                    <p className="text-sm">Travelers find you by city and area.</p>
                  </div>
                </>
              ) : (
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
                </>
              )}
            </FlowBody>
            <FlowActions>
              <Button type="submit" variant="cta" size="xl" isLoading={pending}>
                Next
              </Button>
            </FlowActions>
          </FlowScreen>
        )}
      </fieldset>
    </form>
  )
}
