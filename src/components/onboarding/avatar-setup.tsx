'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { RadioGroup } from 'radix-ui'

import { FlowActions, FlowBody, FlowScreen } from '@/components/layout/flow-screen'
import { DesignImage } from '@/components/onboarding/design-image'
import { StepProgress } from '@/components/onboarding/step-progress'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CHARACTERS } from '@/lib/constants/profile-options'
import { avatarSchema } from '@/lib/validations/onboarding'
import { cn } from '@/lib/utils'

type AvatarSetupProps = {
  backHref: string
  initialStep?: 'intro' | 'choose' | 'ready'
  initialCharacter?: (typeof CHARACTERS)[number]['value']
  onBack?: () => void
  pending?: boolean
  onContinue?: () => void
  continueHref?: string
}

export function AvatarSetup({
  backHref,
  initialStep = 'intro',
  initialCharacter = 'dog',
  onBack,
  pending = false,
  onContinue,
  continueHref = '/traveler/discover'
}: AvatarSetupProps) {
  const router = useRouter()
  const [step, setStep] = useState(initialStep)
  const [character, setCharacter] = useState(initialCharacter)
  function continueSetup() {
    if (onContinue) onContinue()
    else router.push(continueHref)
  }

  if (step === 'ready')
    return (
      <FlowScreen>
        <FlowBody className="items-center justify-start pt-8 text-center">
          <div className="flex size-44 items-center justify-center rounded-full bg-primary-subtle">
            <DesignImage
              name={character === 'dog' ? 'dog-preview' : character}
              size={140}
              alt={`${CHARACTERS.find(({ value }) => value === character)?.label} avatar`}
            />
          </div>
          <h1 className="text-3xl font-extrabold">Meet your new buddy!</h1>
          <p className="text-base text-secondary-text">Your travel buddy is ready.</p>
        </FlowBody>
        <FlowActions>
          <Button type="button" variant="cta" size="xl" onClick={continueSetup} isLoading={pending}>
            Continue
          </Button>
          <p className="text-center text-xs font-medium text-muted-foreground">
            Change your avatar anytime from Profile
          </p>
        </FlowActions>
      </FlowScreen>
    )

  return (
    <FlowScreen
      title={step === 'intro' ? 'Choose your avatar' : 'Choose your character'}
      titleClassName="text-lg font-semibold"
      backHref={step === 'intro' && !onBack ? backHref : undefined}
      onBack={step === 'choose' ? () => setStep('intro') : onBack}
      headerAside={<span className="text-sm font-semibold text-muted-foreground">3 / 3</span>}
    >
      <FlowBody className="justify-start pt-4">
        <StepProgress step={3} />
        {step === 'intro' ? (
          <div className="flex flex-col items-center gap-3">
            <DesignImage name="mascot" size={120} />
            <Card className="rounded-2xl border border-border p-4 text-center ring-0">
              <h1 className="text-base font-normal">
                Pick a travel buddy! Your avatar shows up on your profile, in Discover and in chats.
              </h1>
            </Card>
          </div>
        ) : (
          <>
            <div className="flex justify-center rounded-3xl bg-primary-subtle p-5">
              <DesignImage
                name={character === 'dog' ? 'dog-preview' : character}
                size={140}
                alt="Selected character"
              />
            </div>
            <h1 className="text-lg font-semibold">Pick a character</h1>
            <RadioGroup.Root
              name="character"
              aria-label="Character"
              value={character}
              onValueChange={(value) => {
                const result = avatarSchema.shape.character.safeParse(value)
                if (result.success) setCharacter(result.data)
              }}
              className="grid grid-cols-3 gap-2.5"
            >
              {CHARACTERS.map(({ value, label }) => (
                <RadioGroup.Item
                  key={value}
                  value={value}
                  className={cn(
                    'flex h-27 flex-col items-center justify-center gap-1.5 rounded-2xl border border-border bg-card p-2.5 text-sm font-semibold text-secondary-text outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                    character === value && 'border-2 border-primary bg-primary-subtle text-primary'
                  )}
                >
                  <DesignImage name={value} size={52} />
                  <span>{label}</span>
                </RadioGroup.Item>
              ))}
            </RadioGroup.Root>
          </>
        )}
      </FlowBody>
      <FlowActions>
        {step === 'intro' ? (
          <Button type="button" variant="cta" size="xl" onClick={() => setStep('choose')}>
            Start
          </Button>
        ) : (
          <Button type="button" variant="cta" size="xl" onClick={() => setStep('ready')}>
            Next
          </Button>
        )}
      </FlowActions>
    </FlowScreen>
  )
}
