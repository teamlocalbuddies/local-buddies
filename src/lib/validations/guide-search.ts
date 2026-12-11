import { z } from 'zod'

import { LANGUAGE_CODES } from '@/lib/constants/languages'
import { INTEREST_CODES } from '@/lib/constants/profile-options'

export const GUIDE_SEARCH_QUERY_MAX_LENGTH = 200

export const guideSearchAnswerSchema = z.object({
  message: z.string().trim().min(1),
  guides: z.array(z.object({ number: z.number().int(), reason: z.string().trim() }))
})

export const GUIDE_AGE_MIN = 18
export const GUIDE_AGE_MAX = 99

const guideAgeSchema = z.number().int().min(GUIDE_AGE_MIN).max(GUIDE_AGE_MAX).nullable()

export const guideSearchSlotsSchema = z.object({
  countryCode: z.string().length(2).nullable(),
  cityIds: z.array(z.string().min(1)).max(20),
  anywhere: z.boolean(),
  topic: z.string().trim().min(1).max(GUIDE_SEARCH_QUERY_MAX_LENGTH).nullable(),
  interestCodes: z.array(z.enum(INTEREST_CODES)),
  ageMin: guideAgeSchema,
  ageMax: guideAgeSchema,
  learningLanguageCodes: z.array(z.enum(LANGUAGE_CODES)),
  minRating: z.number().min(1).max(5).nullable()
})

export type GuideSearchSlots = z.infer<typeof guideSearchSlotsSchema>

export const EMPTY_GUIDE_SEARCH_SLOTS: GuideSearchSlots = {
  countryCode: null,
  cityIds: [],
  anywhere: false,
  topic: null,
  interestCodes: [],
  ageMin: null,
  ageMax: null,
  learningLanguageCodes: [],
  minRating: null
}

const textList = z.array(z.string().trim()).catch([])
const optionalText = z.string().trim().min(1).nullable().catch(null)
const flag = z.boolean().catch(false)

export const slotExtractionSchema = z.object({
  countryCode: optionalText,
  cities: textList,
  anywhere: flag,
  unknownPlace: optionalText,
  nearbyCities: textList,
  topic: optionalText,
  interestCodes: textList,
  ageMin: guideAgeSchema.catch(null),
  ageMax: guideAgeSchema.catch(null),
  ageIsVague: flag,
  learningLanguageCodes: textList,
  minRating: z.number().min(1).max(5).nullable().catch(null),
  unsupported: textList,
  searchNow: flag
})

export const GUIDE_SEARCH_ACTIONS = ['search', 'change-country', 'start-over'] as const

export type GuideSearchAction = (typeof GUIDE_SEARCH_ACTIONS)[number]

export const guideSearchTurnSchema = z.object({
  slots: guideSearchSlotsSchema,
  askedForMore: z.boolean(),
  message: z
    .string()
    .trim()
    .min(1, 'Tell me what you are looking for')
    .max(
      GUIDE_SEARCH_QUERY_MAX_LENGTH,
      `Please keep it to ${GUIDE_SEARCH_QUERY_MAX_LENGTH} characters or fewer`
    )
    .optional(),
  action: z.enum(GUIDE_SEARCH_ACTIONS).optional()
})

export type GuideSearchTurn = z.infer<typeof guideSearchTurnSchema>
