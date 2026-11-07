// ISO 639-1 codes of the languages users can pick, e.g. 'pt'. To offer a new language, add its
// code here. The database stores only the codes (`UserProfile.nativeLanguageCodes`,
// `UserProfile.learningLanguageCodes`, `Meetup.practiceLanguageCode`); names come from the built-in
// `Intl.DisplayNames`.
//
// Validate input with Zod: `z.array(z.enum(LANGUAGE_CODES))`.
export const LANGUAGE_CODES = [
  'ar', // Arabic
  'bn', // Bangla
  'ca', // Catalan
  'cs', // Czech
  'da', // Danish
  'de', // German
  'el', // Greek
  'en', // English
  'es', // Spanish
  'fa', // Persian
  'fi', // Finnish
  'fr', // French
  'gu', // Gujarati
  'he', // Hebrew
  'hi', // Hindi
  'hr', // Croatian
  'hu', // Hungarian
  'id', // Indonesian
  'it', // Italian
  'ja', // Japanese
  'ko', // Korean
  'mr', // Marathi
  'ms', // Malay
  'ne', // Nepali
  'nl', // Dutch
  'no', // Norwegian
  'pa', // Punjabi
  'pl', // Polish
  'pt', // Portuguese
  'ro', // Romanian
  'ru', // Russian
  'sk', // Slovak
  'sr', // Serbian
  'sv', // Swedish
  'sw', // Swahili
  'ta', // Tamil
  'te', // Telugu
  'th', // Thai
  'tl', // Filipino (Tagalog)
  'tr', // Turkish
  'uk', // Ukrainian
  'ur', // Urdu
  'vi', // Vietnamese
  'zh' // Chinese
] as const

export type LanguageCode = (typeof LANGUAGE_CODES)[number]

const languageNames = new Intl.DisplayNames(['en'], { type: 'language' })

/** English name of a language, e.g. getLanguageName('pt') → 'Portuguese'. */
export function getLanguageName(code: string) {
  return languageNames.of(code) ?? code
}

/** Every language as `{ code, name }`, sorted by name — ready for a select/combobox. */
export const LANGUAGES = LANGUAGE_CODES.map((code) => ({ code, name: getLanguageName(code) })).sort(
  (a, b) => a.name.localeCompare(b.name)
)
