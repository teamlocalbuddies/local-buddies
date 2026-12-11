import 'server-only'

import { getCountryName } from '@/lib/constants/countries'
import {
  SLOT_EXTRACTION_SYSTEM_PROMPT,
  SLOT_EXTRACTION_TIMEOUT_MS,
  UNSUPPORTED_CONDITIONS,
  type UnsupportedCondition
} from '@/lib/constants/guide-search'
import { LANGUAGE_CODES, type LanguageCode } from '@/lib/constants/languages'
import { INTEREST_CODES, type InterestCode } from '@/lib/constants/profile-options'
import { generateChat } from '@/lib/llm-gateway'
import { slotExtractionSchema, type GuideSearchSlots } from '@/lib/validations/guide-search'

export type SearchCity = { id: string; name: string; countryCode: string }

export type SlotChanges = {
  countryCode: string | null
  cityIds: string[]
  anywhere: boolean
  unknownPlace: { name: string; nearbyCityIds: string[] } | null
  topic: string | null
  interestCodes: InterestCode[]
  ageMin: number | null
  ageMax: number | null
  ageIsVague: boolean
  learningLanguageCodes: LanguageCode[]
  minRating: number | null
  unsupported: UnsupportedCondition[]
  searchNow: boolean
}

export const NO_SLOT_CHANGES: SlotChanges = {
  countryCode: null,
  cityIds: [],
  anywhere: false,
  unknownPlace: null,
  topic: null,
  interestCodes: [],
  ageMin: null,
  ageMax: null,
  ageIsVague: false,
  learningLanguageCodes: [],
  minRating: null,
  unsupported: [],
  searchNow: false
}

type ExtractInput = {
  message: string
  slots: GuideSearchSlots
  cities: SearchCity[]
  userId?: string
}

function normalizeName(name: string) {
  return name.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase()
}

function findCityIds(names: string[], cities: SearchCity[]) {
  const ids = names.flatMap((name) => {
    const city = cities.find((option) => normalizeName(option.name) === normalizeName(name))
    return city ? [city.id] : []
  })
  return [...new Set(ids)]
}

function pickCodes<T extends string>(values: string[], allowed: readonly T[]): T[] {
  const codes = values.flatMap((value) => {
    const code = allowed.find((option) => option === value.trim().toLowerCase())
    return code ? [code] : []
  })
  return [...new Set(codes)]
}

function sameItems(a: string[], b: string[]) {
  return a.length === b.length && a.every((item) => b.includes(item))
}

function describeCities(cities: SearchCity[]) {
  const countryCodes = [...new Set(cities.map((city) => city.countryCode))]
  return countryCodes
    .map((code) => {
      const names = cities.filter((city) => city.countryCode === code).map((city) => city.name)
      return `- ${getCountryName(code)} (${code}): ${names.join(', ')}`
    })
    .join('\n')
}

function describeSlots(slots: GuideSearchSlots, cities: SearchCity[]) {
  return JSON.stringify({
    country: slots.countryCode ? getCountryName(slots.countryCode) : null,
    cities: slots.anywhere
      ? 'anywhere'
      : cities.filter((city) => slots.cityIds.includes(city.id)).map((city) => city.name),
    topic: slots.topic,
    interestCodes: slots.interestCodes,
    ageMin: slots.ageMin,
    ageMax: slots.ageMax,
    learningLanguageCodes: slots.learningLanguageCodes,
    minRating: slots.minRating
  })
}

export async function extractSlotChanges({
  message,
  slots,
  cities,
  userId
}: ExtractInput): Promise<SlotChanges> {
  const content = await generateChat(
    [
      { role: 'system', content: SLOT_EXTRACTION_SYSTEM_PROMPT },
      {
        role: 'user',
        content: [
          `Cities we cover:\n${describeCities(cities)}`,
          `Interest codes: ${INTEREST_CODES.join(', ')}`,
          `Already known: ${describeSlots(slots, cities)}`,
          `Traveler's new message:\n${message}`
        ].join('\n\n')
      }
    ],
    { json: true, timeoutMs: SLOT_EXTRACTION_TIMEOUT_MS, userId }
  )

  let raw: unknown
  try {
    raw = JSON.parse(content)
  } catch (error) {
    console.error('extractSlotChanges got an answer that is not JSON', { message, content, error })
    return NO_SLOT_CHANGES
  }
  const parsed = slotExtractionSchema.safeParse(raw)
  if (!parsed.success) {
    console.error('extractSlotChanges got an unexpected answer', { message, content })
    return NO_SLOT_CHANGES
  }
  const answer = parsed.data

  const countryCodes = new Set(cities.map((city) => city.countryCode))
  const newCountryCode = answer.countryCode?.toUpperCase() ?? null
  const countryCode =
    newCountryCode && countryCodes.has(newCountryCode) && newCountryCode !== slots.countryCode
      ? newCountryCode
      : null
  const countryCities = cities.filter(
    (city) => !slots.countryCode || city.countryCode === slots.countryCode
  )

  const nearbyCityIds = findCityIds(answer.nearbyCities, countryCities)
  const ageMin = answer.ageMin ?? answer.ageMax
  const ageMax = answer.ageMax ?? answer.ageMin

  const cityIds = findCityIds(answer.cities, countryCities)
  const interestCodes = pickCodes(answer.interestCodes, INTEREST_CODES)
  const learningLanguageCodes = pickCodes(answer.learningLanguageCodes, LANGUAGE_CODES)
  const ageChanged =
    ageMin !== null && ageMax !== null && (ageMin !== slots.ageMin || ageMax !== slots.ageMax)

  return {
    countryCode,
    cityIds: sameItems(cityIds, slots.cityIds) ? [] : cityIds,
    anywhere: answer.anywhere && !slots.anywhere,
    unknownPlace: answer.unknownPlace ? { name: answer.unknownPlace, nearbyCityIds } : null,
    topic: answer.topic === slots.topic ? null : answer.topic,
    interestCodes: sameItems(interestCodes, slots.interestCodes) ? [] : interestCodes,
    ageMin: ageChanged ? Math.min(ageMin, ageMax) : null,
    ageMax: ageChanged ? Math.max(ageMin, ageMax) : null,
    ageIsVague: answer.ageIsVague && answer.ageMin === null && answer.ageMax === null,
    learningLanguageCodes: sameItems(learningLanguageCodes, slots.learningLanguageCodes)
      ? []
      : learningLanguageCodes,
    minRating: answer.minRating === slots.minRating ? null : answer.minRating,
    unsupported: pickCodes(answer.unsupported, UNSUPPORTED_CONDITIONS),
    searchNow: answer.searchNow
  }
}

export function hasSlotChanges(changes: SlotChanges) {
  return (
    changes.countryCode !== null ||
    changes.cityIds.length > 0 ||
    changes.anywhere ||
    changes.unknownPlace !== null ||
    changes.topic !== null ||
    changes.interestCodes.length > 0 ||
    changes.ageMin !== null ||
    changes.ageIsVague ||
    changes.learningLanguageCodes.length > 0 ||
    changes.minRating !== null ||
    changes.unsupported.length > 0 ||
    changes.searchNow
  )
}

export function mergeSlots(
  slots: GuideSearchSlots,
  changes: SlotChanges,
  cities: SearchCity[]
): GuideSearchSlots {
  const firstCity = cities.find((city) => city.id === changes.cityIds[0])
  const placeChanged = changes.cityIds.length > 0 || changes.anywhere

  return {
    countryCode: slots.countryCode ?? firstCity?.countryCode ?? null,
    cityIds: changes.anywhere ? [] : changes.cityIds.length > 0 ? changes.cityIds : slots.cityIds,
    anywhere: placeChanged ? changes.anywhere && changes.cityIds.length === 0 : slots.anywhere,
    topic: changes.topic ?? slots.topic,
    interestCodes: changes.interestCodes.length > 0 ? changes.interestCodes : slots.interestCodes,
    ageMin: changes.ageMin ?? slots.ageMin,
    ageMax: changes.ageMax ?? slots.ageMax,
    learningLanguageCodes:
      changes.learningLanguageCodes.length > 0
        ? changes.learningLanguageCodes
        : slots.learningLanguageCodes,
    minRating: changes.minRating ?? slots.minRating
  }
}
