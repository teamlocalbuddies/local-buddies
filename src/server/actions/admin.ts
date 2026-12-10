'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'

import LocalGuideApproved from '@/emails/local-guide-approved'
import LocalGuideRejected from '@/emails/local-guide-rejected'
import { appUrl, sendEmailSafely } from '@/lib/email'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/session'
import {
  makeAdminSchema,
  rejectLocalGuideSchema,
  userStatusSchema,
  type MakeAdminInput,
  type RejectLocalGuideInput
} from '@/lib/validations/admin'

// Admin-only Server Actions. Every action starts with requireAdmin().
// The user id is bound in the page with `.bind(null, user.id)`; bound values come back from the
// browser, but that's fine here because only admins can run these actions.

// The pages that show a user's data.
function revalidateUserPages(userId: string) {
  revalidatePath('/admin')
  revalidatePath('/admin/users')
  revalidatePath(`/admin/users/${userId}`)
  revalidatePath('/admin/id-reviews')
  revalidatePath(`/admin/id-reviews/${userId}`)
  revalidatePath('/admin/admins')
}

export type AdminFormState<Input> = {
  fieldErrors?: Partial<Record<keyof Input, string[]>>
  error?: string
  saved?: boolean
}

const ALREADY_REVIEWED_ERROR = 'This application was already reviewed. Refresh the page.'

/** Approves a local guide application (or re-approves a rejected one) and emails the user. */
export async function approveLocalGuideAction(userId: string): Promise<{ error?: string }> {
  await requireAdmin()

  const { count } = await prisma.user.updateMany({
    where: { id: userId, localGuideStatus: { in: ['NONE', 'PENDING', 'REJECTED'] } },
    data: {
      localGuideStatus: 'APPROVED',
      localGuideRejectionReason: null,
      localGuideReviewedAt: new Date()
    }
  })
  revalidateUserPages(userId)
  if (count === 0) return { error: ALREADY_REVIEWED_ERROR }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true }
  })
  if (!user) return {}

  // User.name (not the display name): it's an account email, like the auth emails.
  await sendEmailSafely({
    to: user.email,
    subject: 'You are verified on Local Buddies',
    react: LocalGuideApproved({ name: user.name, url: appUrl('/local/requests') })
  })
  return {}
}

/** Rejects a local guide application with a reason the user will see (on the site and by email). */
export async function rejectLocalGuideAction(
  userId: string,
  _prev: AdminFormState<RejectLocalGuideInput>,
  formData: FormData
): Promise<AdminFormState<RejectLocalGuideInput>> {
  await requireAdmin()

  const parsed = rejectLocalGuideSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors }

  const { count } = await prisma.user.updateMany({
    where: { id: userId, localGuideStatus: 'PENDING' },
    data: {
      localGuideStatus: 'REJECTED',
      localGuideRejectionReason: parsed.data.reason,
      localGuideReviewedAt: new Date()
    }
  })
  revalidateUserPages(userId)
  if (count === 0) return { error: ALREADY_REVIEWED_ERROR }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true }
  })
  if (!user) return { saved: true }

  await sendEmailSafely({
    to: user.email,
    subject: 'Your Local Buddies ID was not approved',
    react: LocalGuideRejected({
      name: user.name,
      reason: parsed.data.reason,
      url: appUrl('/verify-id')
    })
  })
  return { saved: true }
}

/**
 * Turns off Local mode: the user goes back to traveler only (NONE). Their meetups stay as they
 * are; they just can't open /local anymore.
 */
export async function removeLocalGuideAction(userId: string): Promise<{ error?: string }> {
  await requireAdmin()

  const { count } = await prisma.user.updateMany({
    where: { id: userId, localGuideStatus: 'APPROVED' },
    data: {
      localGuideStatus: 'NONE',
      localGuideRejectionReason: null,
      localGuideReviewedAt: new Date()
    }
  })
  revalidateUserPages(userId)
  if (count === 0) return { error: ALREADY_REVIEWED_ERROR }
  return {}
}

/** Activates or suspends an account. Admins can't suspend themselves. */
export async function setUserStatusAction(userId: string, formData: FormData) {
  const session = await requireAdmin()

  const parsed = userStatusSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success || userId === session.user.id) return

  await prisma.user.update({ where: { id: userId }, data: { status: parsed.data.status } })
  revalidateUserPages(userId)
}

/**
 * Makes a user an admin or a normal user again. Admins can't change their own role, so there's
 * always at least one admin left.
 */
export async function setUserRoleAction(userId: string, role: 'USER' | 'ADMIN') {
  const session = await requireAdmin()
  if (userId === session.user.id) return

  await prisma.user.update({ where: { id: userId }, data: { role } })
  revalidateUserPages(userId)
}

/** /admin/admins: makes the user with this email an admin. */
export async function makeAdminByEmailAction(
  _prev: AdminFormState<MakeAdminInput>,
  formData: FormData
): Promise<AdminFormState<MakeAdminInput>> {
  await requireAdmin()

  const parsed = makeAdminSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true, role: true }
  })
  if (!user) return { fieldErrors: { email: ['No user with this email'] } }
  if (user.role === 'ADMIN') return { fieldErrors: { email: ['This user is already an admin'] } }

  await prisma.user.update({ where: { id: user.id }, data: { role: 'ADMIN' } })
  revalidateUserPages(user.id)
  redirect('/admin/admins')
}
