import { z } from 'zod'

import { MODES } from '@/lib/constants/modes'

export const modeSchema = z.enum(MODES, 'Choose traveler or local')

export const chooseModeSchema = z.object({
  mode: modeSchema
})

export type ChooseModeInput = z.infer<typeof chooseModeSchema>
