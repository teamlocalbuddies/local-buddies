import type { CountryCode } from '@/lib/constants/countries'
import type { LanguageCode } from '@/lib/constants/languages'
import type { InterestCode } from '@/lib/constants/profile-options'

export type ProfileOptions = {
  countries: { code: CountryCode; name: string }[]
  languages: { code: LanguageCode; name: string }[]
}

export type LocationOption = {
  id: string
  name: string
  countryCode: CountryCode
}

// The inputs of ProfileFields (onboarding Details and Edit profile).
export type ProfileFieldValues = {
  name: string
  dateOfBirth: string
  nationalityCode: string
  nativeLanguageCodes: LanguageCode[]
  learningLanguageCodes: LanguageCode[]
  bio: string
}

// Keep dates as input strings; profileSchema converts them before saving.
export type ProfileDraft = ProfileFieldValues & {
  locationId: string
  interestCodes: InterestCode[]
  specialty: string
}
