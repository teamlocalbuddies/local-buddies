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
  const profileExists = await hasProfile(session.user.id)
  if (mode === 'local' && profileExists && session.user.localGuideStatus !== 'APPROVED') {
    redirect('/verify-id')
  }

  const cookieStore = await cookies()
  cookieStore.set(COOKIE_NAMES.mode, mode, COOKIE_OPTIONS)

  // First time: fill in the profile for this mode. Otherwise go to the mode's home.
  redirect(profileExists ? MODE_HOME_PATHS[mode] : MODE_ONBOARDING_PATHS[mode])
}

/**
 * Mode choice (/onboarding/mode, the top bar's "Switch to …" button and the My profile toggle).
 * The mode cookie only becomes `local` for approved local guides: other users who already have a
 * profile are sent to /verify-id and stay travelers. Users without a profile still get
 * the cookie, so onboarding shows the local profile steps.
 */
export async function switchModeOnProfileAction(mode: Mode) {
  const session = await requireSession()
  if (!MODES.includes(mode)) return

  if (
    mode === 'local' &&
    session.user.localGuideStatus !== 'APPROVED' &&
    (await hasProfile(session.user.id))
  ) {
    redirect('/verify-id')
  }

  const cookieStore = await cookies()
  cookieStore.set(COOKIE_NAMES.mode, mode, COOKIE_OPTIONS)
  redirect(MODE_PROFILE_PATHS[mode])
}

/**
 * TEMPORARY: lets a user approve themselves as a local guide from /verify-id, so the team
 * can skip the admin approval while we develop. Remove it when we no longer need that shortcut.
 * Development only (`npm run dev`): in production builds it does nothing, so nobody can approve
 * themselves on the real site, even by calling this action directly.
 */
export async function approveSelfAsLocalGuideAction() {
  const session = await requireSession()
  if (process.env.NODE_ENV !== 'development') redirect('/verify-id')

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
