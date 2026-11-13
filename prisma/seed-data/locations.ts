import type { CountryCode } from '../../src/lib/constants/countries'

// Places where Local Buddies is available. Starter list — the team decides the real one.
// Adding a location here and running `npm run db:seed` is safe: existing rows are kept.
// `countryCode` must be one of COUNTRY_CODES (TypeScript checks it). `timeZone` is the city's IANA
// time zone (https://en.wikipedia.org/wiki/List_of_tz_database_time_zones): meetup times are typed
// and shown in it.
export const LOCATIONS: { name: string; countryCode: CountryCode; timeZone: string }[] = [
  { name: 'Vancouver', countryCode: 'CA', timeZone: 'America/Vancouver' },
  { name: 'Toronto', countryCode: 'CA', timeZone: 'America/Toronto' }
]
