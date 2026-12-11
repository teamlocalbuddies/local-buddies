import 'server-only'
import { after } from 'next/server'

import type { Prisma } from '@/generated/prisma/client'
import { EMBEDDING_MODEL, embedTexts } from '@/lib/llm-gateway'
import { prisma } from '@/lib/prisma'

export const savedSpecialtySelect = {
  id: true,
  specialty: true,
  specialtyEmbeddings: { where: { model: EMBEDDING_MODEL }, select: { id: true } }
} satisfies Prisma.UserProfileSelect

type SavedSpecialty = {
  specialty: string | null
  specialtyEmbeddings: { id: string }[]
}

export function specialtyChanged(saved: SavedSpecialty | null, specialty: string) {
  return saved?.specialty !== specialty
}

export function needsSpecialtyEmbedding(saved: SavedSpecialty | null, specialty: string) {
  return specialtyChanged(saved, specialty) || !saved?.specialtyEmbeddings.length
}

export function deleteSpecialtyEmbeddings(profileId: string) {
  return prisma.specialtyEmbedding.deleteMany({ where: { profileId } })
}

export async function embedSpecialty(profileId: string, specialty: string, userId?: string) {
  try {
    const [embedding] = await embedTexts([specialty], userId)
    const current = await prisma.userProfile.findUnique({
      where: { id: profileId },
      select: { specialty: true }
    })
    if (current?.specialty !== specialty) return

    await prisma.specialtyEmbedding.upsert({
      where: { profileId_model: { profileId, model: EMBEDDING_MODEL } },
      create: { profileId, model: EMBEDDING_MODEL, embedding },
      update: { embedding }
    })
  } catch (error) {
    console.error('Specialty embedding failed', { profileId, model: EMBEDDING_MODEL, error })
  }
}

export function embedSpecialtyAfterResponse(profileId: string, specialty: string, userId: string) {
  after(() => embedSpecialty(profileId, specialty, userId))
}
