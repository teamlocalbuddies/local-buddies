import Image from 'next/image'

import { FlowActions, FlowBody, FlowScreen } from '@/components/layout/flow-screen'
import { Check, ChevronRight } from 'lucide-react'

import { DesignImage } from '@/components/onboarding/design-image'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import type { LanguageCode } from '@/lib/constants/languages'
import type { ProfileDraft, ProfileOptions } from '@/lib/types/onboarding'
import { INTERESTS } from '@/lib/constants/profile-options'

type LocalProfileSummaryProps = {
  languages: ProfileOptions['languages']
  photoUrl?: string
  displayName: string
  profile: ProfileDraft
  cityLabel: string
  onBack: () => void
  onAvatar: () => void
}

export function LocalProfileSummary({
  languages,
  photoUrl,
  displayName,
  profile,
  cityLabel,
  onBack,
  onAvatar
}: LocalProfileSummaryProps) {
  const languageName = (code: LanguageCode) =>
    languages.find((language) => language.code === code)?.name || code
  return (
    <FlowScreen title="Get ready" titleClassName="text-lg font-semibold" onBack={onBack}>
      <FlowBody className="justify-start gap-3.5 pt-4">
        <h1 className="text-2xl font-bold">You&apos;re almost live!</h1>
        <p className="text-base text-secondary-text">
          Finish these steps so travelers can find you.
        </p>
        <Card className="gap-3 rounded-2xl border border-border p-4 ring-0">
          <h2 className="text-lg font-semibold">3 of 5 done</h2>
          <div
            role="progressbar"
            aria-label="Local setup"
            aria-valuemin={0}
            aria-valuemax={5}
            aria-valuenow={3}
            className="h-2 overflow-hidden rounded bg-border"
          >
            <div className="h-full w-3/5 rounded bg-cta" />
          </div>
          {['Profile', 'Area', 'Interests'].map((label) => (
            <div key={label} className="flex items-center gap-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-status-success">
                <Check className="size-3.5 text-primary-foreground" />
              </span>
              <div>
                <p className="text-base font-semibold">{label}</p>
                {label === 'Area' ? (
                  <p className="text-xs font-medium text-muted-foreground">
                    {profile.areaCodes.length ? profile.areaCodes.join(', ') : cityLabel}
                  </p>
                ) : null}
              </div>
            </div>
          ))}
          {['Create your avatar', 'Verify your identity'].map((label) => (
            <button
              key={label}
              type="button"
              onClick={label === 'Create your avatar' ? onAvatar : undefined}
              disabled={label === 'Verify your identity'}
              aria-label={`${label} (not done)`}
              className="flex min-h-11 items-center gap-3 rounded-lg text-left focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-default"
            >
              <span className="size-6 shrink-0 rounded-full border-2 border-border-strong" />
              <span className="flex-1 text-base font-semibold">{label}</span>
              <span className="sr-only">Not done</span>
              <ChevronRight className="size-4.5" />
            </button>
          ))}
        </Card>
        <h2 className="text-sm font-semibold text-muted-foreground">How travelers will see you</h2>
        <Card className="gap-2.5 rounded-2xl border border-border p-4 ring-0">
          <div className="flex items-center gap-3">
            {photoUrl ? (
              <Image
                src={photoUrl}
                alt="Your profile photo"
                width={52}
                height={52}
                unoptimized
                className="size-13 rounded-full object-cover"
              />
            ) : (
              <DesignImage name="local-preview" size={52} />
            )}
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-lg font-semibold">{displayName}</h3>
              <p className="truncate text-xs font-medium text-secondary-text">
                {profile.areaCodes.length ? profile.areaCodes.join(', ') : cityLabel}
              </p>
            </div>
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-secondary-text">
              Not verified yet
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {profile.nativeLanguageCodes.map((code) => (
              <span
                key={code}
                className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary"
              >
                {languageName(code)} · Native
              </span>
            ))}
            {profile.learningLanguageCodes.map((code) => (
              <span
                key={code}
                className="rounded-full bg-cta-subtle px-2.5 py-1 text-xs font-medium text-cta-text"
              >
                {languageName(code)} · Learning
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-x-2 gap-y-1.5">
            {INTERESTS.filter(({ value }) => profile.interestCodes.includes(value)).map(
              ({ value, label }) => (
                <span
                  key={value}
                  className="rounded-full border px-2.5 py-1 text-xs font-medium text-secondary-text"
                >
                  {label}
                </span>
              )
            )}
          </div>
        </Card>
      </FlowBody>
      <FlowActions>
        <Button type="button" variant="cta" size="xl" onClick={onAvatar}>
          Create your avatar
        </Button>
      </FlowActions>
    </FlowScreen>
  )
}
