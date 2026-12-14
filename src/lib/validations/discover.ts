import { z } from 'zod'

import { COUNTRY_CODES } from '@/lib/constants/countries'
import { LANGUAGE_CODES } from '@/lib/constants/languages'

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

// Discover's URL filters, e.g. /traveler/discover?language=pt&page=2. Bad values fall back to
// "no filter" / page 1 instead of showing an error, since anyone can type a URL.
export const discoverSearchParamsSchema = z.object({
  language: z.enum(LANGUAGE_CODES).optional().catch(undefined),
  page: z.coerce.number().int().min(1).catch(1)
})
