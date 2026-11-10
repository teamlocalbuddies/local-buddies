'use client'

import { useActionState } from 'react'
import { Check, Compass, House, type LucideIcon } from 'lucide-react'
import { RadioGroup } from 'radix-ui'

import { FlowActions, FlowBody } from '@/components/layout/flow-screen'
import { Button } from '@/components/ui/button'
import type { Mode } from '@/lib/constants/modes'
import { chooseModeAction, type ChooseModeState } from '@/server/actions/onboarding'

type ModeOption = {
  value: Mode
  title: string
  description: string
  icon: LucideIcon
}

const MODE_OPTIONS: ModeOption[] = [
  {
    value: 'traveler',
    title: 'Traveler only',
    description:
      'All users can use the Traveler mode. Find locals at your destination who would love to practice your native language.',
    icon: Compass
  },
  {
    value: 'local',
    title: 'Traveler + Local',
    description:
      'Also activate the Local mode. Show travelers around your city and practice your desired language.',
    icon: House
  }
]

export function ChooseModeForm() {
  const [state, formAction, pending] = useActionState<ChooseModeState, FormData>(
    chooseModeAction,
    {}
  )

  return (
    <form action={formAction} className="flex flex-1 flex-col">
      <FlowBody heading="How do you plan to use Local Buddies?">
        <p className="text-base text-secondary-text">
          One account can be used for two modes. You can change that anytime.
        </p>
        <RadioGroup.Root
          name="mode"
          defaultValue="traveler"
          aria-label="Mode"
          className="flex flex-col gap-4"
        >
          {MODE_OPTIONS.map(({ value, title, description, icon: Icon }) => (
            <label
              key={value}
              htmlFor={`mode-${value}`}
              className="group flex cursor-pointer items-center gap-3.5 rounded-2xl border bg-card p-4.5 has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary-subtle has-data-[state=checked]:ring-1 has-data-[state=checked]:ring-primary"
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-background text-secondary-text group-has-data-[state=checked]:bg-primary group-has-data-[state=checked]:text-primary-foreground">
                <Icon className="size-6" />
              </span>
              <span className="flex flex-1 flex-col gap-1">
                <span className="text-lg font-semibold">{title}</span>
                <span className="text-sm text-secondary-text">{description}</span>
              </span>
              <RadioGroup.Item
                id={`mode-${value}`}
                value={value}
                className="flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-border-strong bg-card outline-none focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=checked]:border-primary data-[state=checked]:bg-primary"
              >
                <RadioGroup.Indicator>
                  <Check className="size-3.5 text-primary-foreground" />
                </RadioGroup.Indicator>
              </RadioGroup.Item>
            </label>
          ))}
        </RadioGroup.Root>
        {state.fieldErrors?.mode ? (
          <p role="alert" className="text-sm text-destructive">
            {state.fieldErrors.mode[0]}
          </p>
        ) : null}
      </FlowBody>
      <FlowActions>
        <Button type="submit" variant="cta" size="xl" isLoading={pending}>
          Continue
        </Button>
      </FlowActions>
    </form>
  )
}
