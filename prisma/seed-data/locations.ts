import type { CountryCode } from '../../src/lib/constants/countries'

// Places where Local Buddies is available. Starter list — the team decides the real one.
// Adding a location here and running `npm run db:seed` is safe: existing rows are kept.
// `countryCode` must be one of COUNTRY_CODES (TypeScript checks it).
export const LOCATIONS: { name: string; countryCode: CountryCode }[] = [
  { name: 'Vancouver', countryCode: 'CA' },
  { name: 'Toronto', countryCode: 'CA' }
]
