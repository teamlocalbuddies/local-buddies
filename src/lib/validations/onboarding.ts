import { z } from 'zod'

import { isOldEnough, MIN_AGE } from '@/lib/age'

export const birthDateSchema = z.iso
  .date('Enter your date of birth')
  .refine(isOldEnough, `You must be ${MIN_AGE} or older`)
