import type { z } from 'zod'
import type { CountryCode } from '@/lib/constants/countries'
import type { LanguageCode } from '@/lib/constants/languages'
import type { INTERESTS } from '@/lib/constants/profile-options'
import type { profileSchema } from '@/lib/validations/profile'

export type ProfileOptions = {
  countries: { code: CountryCode; name: string }[]
  languages: { code: LanguageCode; name: string }[]
}

export type LocationOption = {
  id: string
  name: string
  countryCode: CountryCode
}

// Keep dates as input strings; Gui's profileSchema converts them before saving.
export type ProfileDraft = Omit<
  z.input<typeof profileSchema>,
  'nationalityCode' | 'dateOfBirth' | 'locationId'
> & {
  nationalityCode: string
  dateOfBirth: string
  locationId: string
  photo?: File
  areaCodes: string[]
  interestCodes: (typeof INTERESTS)[number]['value'][]
}
