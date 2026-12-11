import 'server-only'

import type { Prisma } from '@/generated/prisma/client'
import {
  FALLBACK_GUIDE_COUNT,
  GUIDE_SEARCH_SYSTEM_PROMPT,
  MAX_CANDIDATES,
  MIN_SIMILARITY,
  SEARCH_QUERY_INSTRUCTION
} from '@/lib/constants/guide-search'
import { getInterestLabels } from '@/lib/constants/profile-options'
import { EMBEDDING_MODEL, embedSearchQuery, generateChat } from '@/lib/llm-gateway'
import { prisma } from '@/lib/prisma'
import { getReviewStatsForUsers } from '@/lib/reviews'
import { guideSearchAnswerSchema } from '@/lib/validations/guide-search'

const FALLBACK_MESSAGE = "I couldn't write an answer, but these guides may match."

export type GuideSearchFilters = {
  countryCode: string | null
  cityIds: string[]
  ageMin: number | null
  ageMax: number | null
  interestCodes: string[]
  learningLanguageCodes: string[]
  minRating: number | null
}

export const NO_GUIDE_SEARCH_FILTERS: GuideSearchFilters = {
  countryCode: null,
  cityIds: [],
  ageMin: null,
  ageMax: null,
  interestCodes: [],
  learningLanguageCodes: [],
  minRating: null
}

export type RankedGuide = {
  userId: string
  name: string
  locationName: string | null
  specialty: string | null
  interestCodes: string[]
  photoUrl: string | null
  avatarCode: string | null
  score: number | null
}

export type GuideCandidate = RankedGuide & { matchedBy: 'specialty' | 'interest' }

export type ChosenGuide = GuideCandidate & { reason: string | null }

export type GuideChoice = {
  message: string
  guides: ChosenGuide[]
}

export type GuideCandidates = {
  candidates: GuideCandidate[]
  widened: boolean
}

type GuideSearchInput = {
  topic: string
  filters: GuideSearchFilters
  userId?: string
}

type RankGuidesInput = {
  queryEmbedding: number[]
  filters: GuideSearchFilters
  excludeUserId?: string
}

export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0
  let normA = 0
  let normB = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    normA += a[i] * a[i]
    normB += b[i] * b[i]
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB))
}

function birthDateYearsAgo(years: number) {
  const date = new Date()
  date.setUTCHours(0, 0, 0, 0)
  date.setUTCFullYear(date.getUTCFullYear() - years)
  return date
}

function profileFilter({
  countryCode,
  cityIds,
  ageMin,
  ageMax,
  learningLanguageCodes
}: GuideSearchFilters): Prisma.UserProfileWhereInput {
  return {
    ...(cityIds.length > 0
      ? { locationId: { in: cityIds } }
      : countryCode
        ? { location: { countryCode } }
        : {}),
    ...(ageMin !== null || ageMax !== null
      ? {
          dateOfBirth: {
            ...(ageMin !== null ? { lte: birthDateYearsAgo(ageMin) } : {}),
            ...(ageMax !== null ? { gt: birthDateYearsAgo(ageMax + 1) } : {})
          }
        }
      : {}),
    ...(learningLanguageCodes.length > 0
      ? { learningLanguageCodes: { hasSome: learningLanguageCodes } }
      : {})
  }
}

export function widenToCountry(filters: GuideSearchFilters): GuideSearchFilters | null {
  return filters.cityIds.length > 0 && filters.countryCode ? { ...filters, cityIds: [] } : null
}

export function embedGuideSearchQuery(topic: string, userId?: string): Promise<number[]> {
  return embedSearchQuery(topic, SEARCH_QUERY_INSTRUCTION, userId)
}

export async function rankGuides({
  queryEmbedding,
  filters,
  excludeUserId
}: RankGuidesInput): Promise<RankedGuide[]> {
  const profiles = await prisma.userProfile.findMany({
    where: {
      ...profileFilter(filters),
      user: {
        localGuideStatus: 'APPROVED',
        status: 'ACTIVE',
        ...(excludeUserId ? { id: { not: excludeUserId } } : {})
      }
    },
    select: {
      userId: true,
      specialty: true,
      interestCodes: true,
      photoUrl: true,
      avatarCode: true,
      location: { select: { name: true } },
      user: { select: { name: true } },
      specialtyEmbeddings: {
        where: { model: EMBEDDING_MODEL },
        select: { embedding: true },
        take: 1
      }
    }
  })

  const ratings =
    filters.minRating !== null
      ? await getReviewStatsForUsers(profiles.map((profile) => profile.userId))
      : null

  return profiles
    .filter((profile) => {
      if (!ratings || filters.minRating === null) return true
      const average = ratings.get(profile.userId)?.average
      return average !== null && average !== undefined && average >= filters.minRating
    })
    .map((profile) => {
      const embedding = profile.specialty ? profile.specialtyEmbeddings[0]?.embedding : undefined
      return {
        userId: profile.userId,
        name: profile.user.name,
        locationName: profile.location?.name ?? null,
        specialty: profile.specialty,
        interestCodes: profile.interestCodes,
        photoUrl: profile.photoUrl,
        avatarCode: profile.avatarCode,
        score: embedding ? cosineSimilarity(queryEmbedding, embedding) : null
      }
    })
    .sort((a, b) => (b.score ?? -1) - (a.score ?? -1))
}

export function pickCandidates(ranked: RankedGuide[], interestCodes: string[]): GuideCandidate[] {
  const matchesSpecialty = (guide: RankedGuide) =>
    guide.score !== null && guide.score >= MIN_SIMILARITY
  const bySpecialty = ranked
    .filter(matchesSpecialty)
    .map((guide) => ({ ...guide, matchedBy: 'specialty' as const }))
  const byInterest = ranked
    .filter(
      (guide) =>
        !matchesSpecialty(guide) && guide.interestCodes.some((code) => interestCodes.includes(code))
    )
    .map((guide) => ({ ...guide, matchedBy: 'interest' as const }))
  return [...bySpecialty, ...byInterest].slice(0, MAX_CANDIDATES)
}

export async function findGuideCandidates({
  topic,
  filters,
  userId
}: GuideSearchInput): Promise<GuideCandidates> {
  const queryEmbedding = await embedGuideSearchQuery(topic, userId)
  const candidates = pickCandidates(
    await rankGuides({ queryEmbedding, filters, excludeUserId: userId }),
    filters.interestCodes
  )
  const countryFilters = widenToCountry(filters)
  if (candidates.length > 0 || !countryFilters) return { candidates, widened: false }

  return {
    candidates: pickCandidates(
      await rankGuides({ queryEmbedding, filters: countryFilters, excludeUserId: userId }),
      filters.interestCodes
    ),
    widened: true
  }
}

function describeGuide(guide: GuideCandidate, index: number) {
  const interests = getInterestLabels(guide.interestCodes).join(', ') || 'none'
  return `${index + 1}. ${guide.name} (${guide.locationName ?? 'unknown city'})
   Specialty: ${guide.specialty ?? 'not written yet'}
   Interests: ${interests}`
}

export async function chooseGuides(
  topic: string,
  candidates: GuideCandidate[],
  userId?: string
): Promise<GuideChoice> {
  const guideList = candidates.map(describeGuide).join('\n')

  try {
    const content = await generateChat(
      [
        { role: 'system', content: GUIDE_SEARCH_SYSTEM_PROMPT },
        { role: 'user', content: `Traveler's request:\n${topic}\n\nLocal guides:\n${guideList}` }
      ],
      { json: true, userId }
    )
    const answer = guideSearchAnswerSchema.parse(JSON.parse(content))

    const chosenNumbers = new Set<number>()
    const guides = answer.guides
      .flatMap(({ number, reason }) => {
        const guide = candidates[number - 1]
        if (!guide || chosenNumbers.has(number)) return []
        chosenNumbers.add(number)
        return [{ ...guide, reason: reason || null }]
      })
      .sort((a, b) => Number(a.matchedBy === 'interest') - Number(b.matchedBy === 'interest'))
    return { message: answer.message, guides }
  } catch (error) {
    console.error('chooseGuides failed, showing the best matches instead', {
      topic,
      candidateCount: candidates.length,
      error
    })
    return {
      message: FALLBACK_MESSAGE,
      guides: candidates.slice(0, FALLBACK_GUIDE_COUNT).map((guide) => ({ ...guide, reason: null }))
    }
  }
}
