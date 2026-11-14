'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

import { COOKIE_NAMES, COOKIE_OPTIONS } from '@/lib/constants/cookies'
import { requireSession } from '@/lib/session'
import { discoverLocationFormSchema } from '@/lib/validations/discover'

export async function chooseDiscoverLocationAction(formData: FormData) {
  await requireSession()

  const parsed = discoverLocationFormSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return

  const cookieStore = await cookies()
  cookieStore.set(COOKIE_NAMES.discoverLocation, JSON.stringify(parsed.data), COOKIE_OPTIONS)
  revalidatePath('/traveler/discover')
}
