import { z } from 'zod'

export const birthDateSchema = z.iso
  .date()
  .refine(
    (value) => new Date(`${value}T00:00:00Z`) < new Date(),
    'Enter a date of birth in the past.'
  )
