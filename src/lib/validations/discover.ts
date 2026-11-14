import { z } from 'zod'

import { COUNTRY_CODES } from '@/lib/constants/countries'

export const discoverLocationSchema = z.object({
  country: z.enum(COUNTRY_CODES).nullable(),
  city: z.string().min(1).max(100).nullable()
})

export type DiscoverLocation = z.infer<typeof discoverLocationSchema>

export const discoverLocationFormSchema = z.object({
  country: z.union([z.literal(''), z.enum(COUNTRY_CODES)]).transform((value) => value || null),
  city: z
    .string()
    .max(100)
    .transform((value) => value || null)
})
