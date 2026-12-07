'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { z } from 'zod'

import { COOKIE_NAMES, COOKIE_OPTIONS } from '@/lib/constants/cookies'
import { MODES, type Mode } from '@/lib/constants/modes'
import {
  getHomePath,
  hasProfile,
  MODE_HOME_PATHS,
  MODE_ONBOARDING_PATHS,
  MODE_PROFILE_PATHS
} from '@/lib/mode'
import { prisma } from '@/lib/prisma'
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
  cookieStore.set(COOKIE_NAMES.mode, mode, COOKIE_OPTIONS)

  // First time: fill in the profile for this mode. Otherwise go to the mode's home.
  const profileExists = await hasProfile(session.user.id)
  redirect(profileExists ? MODE_HOME_PATHS[mode] : MODE_ONBOARDING_PATHS[mode])
}

/**
 * "Switch mode" in the top bar: remembers the other mode (so the next login lands there too) and
 * opens its home. Users who aren't approved local guides are sent on to /onboarding/verify-id by
 * the /local pages (requireLocalGuide()).
 */
export async function switchModeAction(mode: Mode) {
  await requireSession()
  if (!MODES.includes(mode)) return

  const cookieStore = await cookies()
  cookieStore.set(COOKIE_NAMES.mode, mode, COOKIE_OPTIONS)
  redirect(MODE_HOME_PATHS[mode])
}

export async function switchModeOnProfileAction(mode: Mode) {
  await requireSession()
  if (!MODES.includes(mode)) return

  const cookieStore = await cookies()
  cookieStore.set(COOKIE_NAMES.mode, mode, COOKIE_OPTIONS)
  redirect(MODE_PROFILE_PATHS[mode])
}

/**
 * TEMPORARY: lets a user approve themselves as a local guide from /onboarding/verify-id, so the team
 * can skip the admin approval while we develop. Remove it when we no longer need that shortcut.
 * Development only (`npm run dev`): in production builds it does nothing, so nobody can approve
 * themselves on the real site, even by calling this action directly.
 */
export async function approveSelfAsLocalGuideAction() {
  const session = await requireSession()
  if (process.env.NODE_ENV !== 'development') redirect('/onboarding/verify-id')

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      localGuideStatus: 'APPROVED',
      localGuideRejectionReason: null,
      localGuideReviewedAt: new Date()
    }
  })

  // Local guides need a location; the local onboarding form already asked for it.
  redirect(await getHomePath(session.user.id))
}
