import 'server-only'

import { getAvatarCode, type AvatarCode } from '@/lib/constants/avatars'
import { getCountryName } from '@/lib/constants/countries'
import {
  GUIDE_SEARCH_UNAVAILABLE_MESSAGE,
  type UnsupportedCondition
} from '@/lib/constants/guide-search'
import { getLanguageName } from '@/lib/constants/languages'
import { chooseGuides, findGuideCandidates } from '@/lib/guide-search'
import {
  extractSlotChanges,
  hasSlotChanges,
  mergeSlots,
  NO_SLOT_CHANGES,
  type SearchCity,
  type SlotChanges
} from '@/lib/guide-search-slots'
import { prisma } from '@/lib/prisma'
import {
  EMPTY_GUIDE_SEARCH_SLOTS,
  type GuideSearchAction,
  type GuideSearchSlots,
  type GuideSearchTurn
} from '@/lib/validations/guide-search'

const OFF_TOPIC_MESSAGE = 'Sorry, I can only help you find local guides.'

const UNSUPPORTED_LABELS: Record<UnsupportedCondition, string> = {
  gender: 'gender',
  job: 'job',
  experience: 'how many tours someone has done'
}

const AGE_CHOICES = [
  { label: '20s', ageMin: 20, ageMax: 29 },
  { label: 'Under 40', ageMin: 18, ageMax: 39 },
  { label: 'Any age', ageMin: null, ageMax: null }
]

export type GuideSearchCard = {
  id: string
  name: string
  locationName: string | null
  reason: string | null
  photoUrl: string | null
  character: AvatarCode
}

export type GuideSearchChoice = {
  label: string
  patch: Partial<GuideSearchSlots>
  action?: GuideSearchAction
}

export type BuddyReply = {
  text: string
  guides?: GuideSearchCard[]
  choices?: GuideSearchChoice[]
}

export type GuideSearchState = {
  slots: GuideSearchSlots
  askedForMore: boolean
}

export type GuideSearchStep = GuideSearchState & {
  replies: BuddyReply[]
  closed: boolean
}

type Context = {
  cities: SearchCity[]
  countryCodes: string[]
}

async function loadContext(): Promise<Context> {
  const cities = await prisma.location.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true, countryCode: true }
  })
  const countryCodes = [...new Set(cities.map((city) => city.countryCode))].sort((a, b) =>
    getCountryName(a).localeCompare(getCountryName(b))
  )
  return { cities, countryCodes }
}

function joinNames(names: string[]) {
  if (names.length <= 1) return names.join('')
  return `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
}

function cityNames(ids: string[], cities: SearchCity[]) {
  return cities.filter((city) => ids.includes(city.id)).map((city) => city.name)
}

function describePlace(slots: GuideSearchSlots, cities: SearchCity[]) {
  const country = slots.countryCode ? getCountryName(slots.countryCode) : 'every country'
  return slots.anywhere || slots.cityIds.length === 0
    ? country
    : joinNames(cityNames(slots.cityIds, cities))
}

function describeSearch(slots: GuideSearchSlots, cities: SearchCity[]) {
  const details = [
    slots.ageMin !== null && slots.ageMax !== null ? `age ${slots.ageMin}–${slots.ageMax}` : null,
    slots.learningLanguageCodes.length > 0
      ? `learning ${joinNames(slots.learningLanguageCodes.map(getLanguageName))}`
      : null,
    slots.minRating !== null ? `rated ${slots.minRating}+ stars` : null
  ].filter(Boolean)
  return `Searching in ${describePlace(slots, cities)} for ${slots.topic}${
    details.length > 0 ? ` (${details.join(', ')})` : ''
  }…`
}

function sanitizeSlots(slots: GuideSearchSlots, { cities, countryCodes }: Context) {
  const countryCode =
    slots.countryCode && countryCodes.includes(slots.countryCode) ? slots.countryCode : null
  const cityIds = slots.cityIds.filter((id) =>
    cities.some((city) => city.id === id && city.countryCode === countryCode)
  )
  return { ...slots, countryCode, cityIds }
}

function countryChoices({ countryCodes }: Context): GuideSearchChoice[] {
  return countryCodes.map((code) => ({
    label: getCountryName(code),
    patch: { countryCode: code, cityIds: [], anywhere: false }
  }))
}

function step(state: GuideSearchState, replies: BuddyReply[], closed = false): GuideSearchStep {
  return { ...state, replies, closed }
}

function greeting(slots: GuideSearchSlots, context: Context): BuddyReply {
  if (!slots.countryCode) {
    return { text: 'Hi! Which country are you visiting?', choices: countryChoices(context) }
  }
  return {
    text: `Hi! Planning a trip to ${getCountryName(slots.countryCode)}? Tell me which city you're visiting and what you'd like to do there.`,
    choices: [{ label: 'Change country', patch: {}, action: 'change-country' }]
  }
}

export async function startGuideSearch(countryCode: string | null): Promise<GuideSearchStep> {
  const context = await loadContext()
  const slots = sanitizeSlots({ ...EMPTY_GUIDE_SEARCH_SLOTS, countryCode }, context)
  return step({ slots, askedForMore: false }, [greeting(slots, context)])
}

function unsupportedNote(changes: SlotChanges): BuddyReply[] {
  if (changes.unsupported.length === 0) return []
  const labels = joinNames(changes.unsupported.map((condition) => UNSUPPORTED_LABELS[condition]))
  return [{ text: `Sorry, I can't search by ${labels}, so I'll leave that out.` }]
}

async function search(
  state: GuideSearchState,
  replies: BuddyReply[],
  userId: string,
  { cities }: Context
): Promise<GuideSearchStep> {
  const { slots } = state
  const startOver: GuideSearchChoice = { label: 'Start over', patch: {}, action: 'start-over' }
  const searching = { text: describeSearch(slots, cities) }

  const { candidates, widened } = await findGuideCandidates({
    topic: slots.topic ?? '',
    filters: {
      countryCode: slots.countryCode,
      cityIds: slots.anywhere ? [] : slots.cityIds,
      ageMin: slots.ageMin,
      ageMax: slots.ageMax,
      interestCodes: slots.interestCodes,
      learningLanguageCodes: slots.learningLanguageCodes,
      minRating: slots.minRating
    },
    userId
  })

  const place = describePlace(slots, cities)
  const country = slots.countryCode ? getCountryName(slots.countryCode) : ''
  if (candidates.length === 0) {
    const text = widened
      ? `I couldn't find a guide for that in ${place} or anywhere else in ${country}. Try other words or fewer conditions.`
      : `I couldn't find a guide for that in ${place}. Try other words or fewer conditions.`
    return step(state, [...replies, searching, { text, choices: [startOver] }])
  }

  const choice = await chooseGuides(slots.topic ?? '', candidates, userId)
  const message = widened
    ? `No guides in ${place} matched, so I looked across ${country}.\n${choice.message}`
    : choice.message
  const guides = choice.guides.map((guide) => ({
    id: guide.userId,
    name: guide.name,
    locationName: guide.locationName,
    reason: guide.reason,
    photoUrl: guide.photoUrl,
    character: getAvatarCode(guide.userId, guide.avatarCode)
  }))
  return step(state, [
    ...replies,
    searching,
    { text: message, guides: guides.length > 0 ? guides : undefined, choices: [startOver] }
  ])
}

export async function continueGuideSearch(
  turn: GuideSearchTurn,
  userId: string
): Promise<GuideSearchStep> {
  const context = await loadContext()
  const { cities } = context
  let slots = sanitizeSlots(turn.slots, context)
  let askedForMore = turn.askedForMore

  if (turn.action === 'start-over') {
    slots = { ...EMPTY_GUIDE_SEARCH_SLOTS, countryCode: slots.countryCode }
    return step({ slots, askedForMore: false }, [greeting(slots, context)])
  }
  if (turn.action === 'change-country') {
    return step({ slots, askedForMore }, [
      { text: 'Which country are you visiting?', choices: countryChoices(context) }
    ])
  }

  let changes = NO_SLOT_CHANGES
  const replies: BuddyReply[] = []
  if (turn.message) {
    changes = await extractSlotChanges({ message: turn.message, slots, cities, userId })
    if (!hasSlotChanges(changes)) replies.push({ text: OFF_TOPIC_MESSAGE })
  }
  const offTopic = turn.message !== undefined && !hasSlotChanges(changes)
  const next: GuideSearchAction | undefined = askedForMore ? 'search' : undefined

  slots = mergeSlots(slots, changes, cities)
  replies.push(...unsupportedNote(changes))
  const state = () => ({ slots, askedForMore })

  if (changes.countryCode) {
    const newCountry = getCountryName(changes.countryCode)
    const currentCountry = slots.countryCode ? getCountryName(slots.countryCode) : null
    return step(state(), [
      ...replies,
      {
        text: currentCountry
          ? `You're searching in ${currentCountry}. Do you want to switch to ${newCountry}?`
          : `Do you want to search in ${newCountry}?`,
        choices: [
          {
            label: `Switch to ${newCountry}`,
            patch: { countryCode: changes.countryCode, cityIds: [], anywhere: false }
          },
          ...(currentCountry ? [{ label: `Stay in ${currentCountry}`, patch: {} }] : [])
        ]
      }
    ])
  }

  if (!slots.countryCode) {
    return step(state(), [
      ...replies,
      { text: 'Which country are you visiting?', choices: countryChoices(context) }
    ])
  }
  const country = getCountryName(slots.countryCode)

  if (changes.unknownPlace) {
    const { name, nearbyCityIds } = changes.unknownPlace
    const extraIds = slots.anywhere ? [] : nearbyCityIds.filter((id) => !slots.cityIds.includes(id))
    if (extraIds.length > 0) {
      const extraNames = joinNames(cityNames(extraIds, cities))
      const currentNames = joinNames(cityNames(slots.cityIds, cities))
      return step(state(), [
        ...replies,
        {
          text: `I don't have guides in ${name} yet, but ${extraNames} ${
            extraIds.length > 1 ? 'are' : 'is'
          } close by. Should I search there too?`,
          choices: [
            {
              label: `Add ${extraNames}`,
              patch: { cityIds: [...slots.cityIds, ...extraIds], anywhere: false },
              action: next
            },
            {
              label: currentNames ? `Just ${currentNames}` : 'No, thanks',
              patch: {},
              action: next
            }
          ]
        }
      ])
    }
    replies.push({ text: `I don't have guides in ${name} yet.` })
  }

  if (changes.ageIsVague) {
    return step(state(), [
      ...replies,
      {
        text: 'How old would you like your guide to be?',
        choices: AGE_CHOICES.map(({ label, ageMin, ageMax }) => ({
          label,
          patch: { ageMin, ageMax },
          action: next
        }))
      }
    ])
  }

  if (slots.cityIds.length === 0 && !slots.anywhere) {
    const question = slots.topic
      ? `Which city in ${country}?`
      : `Which city in ${country} are you visiting, and what would you like to do there?`
    return step(state(), [
      ...replies,
      {
        text: `${question} If you're not sure about the city, I can look anywhere in ${country}.`,
        choices: [
          {
            label: `Anywhere in ${country}`,
            patch: { anywhere: true, cityIds: [] },
            action: next
          },
          ...cities
            .filter((city) => city.countryCode === slots.countryCode)
            .map((city) => ({
              label: city.name,
              patch: { cityIds: [city.id], anywhere: false },
              action: next
            }))
        ]
      }
    ])
  }

  if (!slots.topic) {
    return step(state(), [
      ...replies,
      { text: `What would you like to do in ${describePlace(slots, cities)}?` }
    ])
  }

  const wantsSearch =
    turn.action === 'search' || changes.searchNow || (askedForMore && !!turn.message && !offTopic)
  if (!wantsSearch) {
    askedForMore = true
    return step(state(), [
      ...replies,
      {
        text: `Got it: ${slots.topic} in ${describePlace(slots, cities)}. Anything else? For example the guide's age, a language they're learning, or good reviews.`,
        choices: [{ label: 'No, search now', patch: {}, action: 'search' }]
      }
    ])
  }

  return search({ slots, askedForMore: true }, replies, userId, context)
}

export function unavailableStep(state: GuideSearchState): GuideSearchStep {
  return step(state, [{ text: GUIDE_SEARCH_UNAVAILABLE_MESSAGE }], true)
}
