'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { z } from 'zod'

import { MODE_COOKIE_NAME, MODE_COOKIE_OPTIONS } from '@/lib/constants/modes'
import { hasProfile, MODE_HOME_PATHS, MODE_ONBOARDING_PATHS } from '@/lib/mode'
import { requireSession } from '@/lib/session'
import { chooseModeSchema, type ChooseModeInput } from '@/lib/validations/mode'

export type ChooseModeState = {
  fieldErrors?: Partial<Record<keyof ChooseModeInput, string[]>>
}

export async function chooseModeAction(
  _prev: ChooseModeState,
  formData: FormData
): Promise<ChooseModeState> {
  const session = await requireSession()

  const parsed = chooseModeSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors }
  }

  const { mode } = parsed.data
  const cookieStore = await cookies()
  cookieStore.set(MODE_COOKIE_NAME, mode, MODE_COOKIE_OPTIONS)

  // First time: fill in the profile for this mode. Otherwise go to the mode's home.
  const profileExists = await hasProfile(session.user.id)
  redirect(profileExists ? MODE_HOME_PATHS[mode] : MODE_ONBOARDING_PATHS[mode])
}
