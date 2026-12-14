import type { CountryCode } from '../../src/lib/constants/countries'

// Places where Local Buddies is available. Canada, Japan, South Korea, Brazil and Mexico.
// Adding a location here and running `npm run db:seed` is safe: existing rows are kept.
// `countryCode` must be one of COUNTRY_CODES (TypeScript checks it). `timeZone` is the city's IANA
// time zone (https://en.wikipedia.org/wiki/List_of_tz_database_time_zones): meetup times are typed
// and shown in it.
export const LOCATIONS: { name: string; countryCode: CountryCode; timeZone: string }[] = [
  { name: 'Vancouver', countryCode: 'CA', timeZone: 'America/Vancouver' },
  { name: 'Toronto', countryCode: 'CA', timeZone: 'America/Toronto' },
  { name: 'Victoria', countryCode: 'CA', timeZone: 'America/Vancouver' },
  { name: 'Montreal', countryCode: 'CA', timeZone: 'America/Toronto' },
  { name: 'Quebec City', countryCode: 'CA', timeZone: 'America/Toronto' },
  { name: 'Ottawa', countryCode: 'CA', timeZone: 'America/Toronto' },
  { name: 'Calgary', countryCode: 'CA', timeZone: 'America/Edmonton' },
  { name: 'Banff', countryCode: 'CA', timeZone: 'America/Edmonton' },
  { name: 'Halifax', countryCode: 'CA', timeZone: 'America/Halifax' },
  { name: 'Tokyo', countryCode: 'JP', timeZone: 'Asia/Tokyo' },
  { name: 'Kanagawa', countryCode: 'JP', timeZone: 'Asia/Tokyo' },
  { name: 'Osaka', countryCode: 'JP', timeZone: 'Asia/Tokyo' },
  { name: 'Kyoto', countryCode: 'JP', timeZone: 'Asia/Tokyo' },
  { name: 'Hyogo', countryCode: 'JP', timeZone: 'Asia/Tokyo' },
  { name: 'Hokkaido', countryCode: 'JP', timeZone: 'Asia/Tokyo' },
  { name: 'Miyagi', countryCode: 'JP', timeZone: 'Asia/Tokyo' },
  { name: 'Aichi', countryCode: 'JP', timeZone: 'Asia/Tokyo' },
  { name: 'Fukuoka', countryCode: 'JP', timeZone: 'Asia/Tokyo' },
  { name: 'Hiroshima', countryCode: 'JP', timeZone: 'Asia/Tokyo' },
  { name: 'Ishikawa', countryCode: 'JP', timeZone: 'Asia/Tokyo' },
  { name: 'Okinawa', countryCode: 'JP', timeZone: 'Asia/Tokyo' },
  { name: 'Seoul', countryCode: 'KR', timeZone: 'Asia/Seoul' },
  { name: 'Busan', countryCode: 'KR', timeZone: 'Asia/Seoul' },
  { name: 'Jeju', countryCode: 'KR', timeZone: 'Asia/Seoul' },
  { name: 'Gyeongbuk', countryCode: 'KR', timeZone: 'Asia/Seoul' },
  { name: 'Gyeonggi', countryCode: 'KR', timeZone: 'Asia/Seoul' },
  { name: 'Incheon', countryCode: 'KR', timeZone: 'Asia/Seoul' },
  { name: 'Rio de Janeiro', countryCode: 'BR', timeZone: 'America/Sao_Paulo' },
  { name: 'São Paulo', countryCode: 'BR', timeZone: 'America/Sao_Paulo' },
  { name: 'Florianópolis', countryCode: 'BR', timeZone: 'America/Sao_Paulo' },
  { name: 'Foz do Iguaçu', countryCode: 'BR', timeZone: 'America/Sao_Paulo' },
  { name: 'Belo Horizonte', countryCode: 'BR', timeZone: 'America/Sao_Paulo' },
  { name: 'Salvador', countryCode: 'BR', timeZone: 'America/Bahia' },
  { name: 'Recife', countryCode: 'BR', timeZone: 'America/Recife' },
  { name: 'Manaus', countryCode: 'BR', timeZone: 'America/Manaus' },
  { name: 'Mexico City', countryCode: 'MX', timeZone: 'America/Mexico_City' },
  { name: 'Guadalajara', countryCode: 'MX', timeZone: 'America/Mexico_City' },
  { name: 'Oaxaca', countryCode: 'MX', timeZone: 'America/Mexico_City' },
  { name: 'San Miguel de Allende', countryCode: 'MX', timeZone: 'America/Mexico_City' },
  { name: 'Puebla', countryCode: 'MX', timeZone: 'America/Mexico_City' },
  { name: 'Cancún', countryCode: 'MX', timeZone: 'America/Cancun' },
  { name: 'Mérida', countryCode: 'MX', timeZone: 'America/Merida' },
  { name: 'Puerto Vallarta', countryCode: 'MX', timeZone: 'America/Bahia_Banderas' }
]
