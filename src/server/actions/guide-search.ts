'use server'

import {
  continueGuideSearch,
  unavailableStep,
  type GuideSearchState,
  type GuideSearchStep
} from '@/lib/guide-search-chat'
import { requireSession } from '@/lib/session'
import { guideSearchTurnSchema, type GuideSearchTurn } from '@/lib/validations/guide-search'

export async function sendGuideSearchTurnAction(turn: GuideSearchTurn): Promise<GuideSearchStep> {
  const session = await requireSession()

  const parsed = guideSearchTurnSchema.safeParse(turn)
  if (!parsed.success) {
    const state: GuideSearchState = { slots: turn.slots, askedForMore: turn.askedForMore }
    return {
      ...state,
      replies: [{ text: parsed.error.issues[0]?.message ?? 'Please try again.' }],
      closed: false
    }
  }

  try {
    return await continueGuideSearch(parsed.data, session.user.id)
  } catch (error) {
    console.error('Guide search chat failed', { turn: parsed.data, error })
    return unavailableStep({ slots: parsed.data.slots, askedForMore: parsed.data.askedForMore })
  }
}
