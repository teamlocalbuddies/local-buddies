export const COOKIE_NAMES = {
  mode: 'mode',
  discoverLocation: 'discover_location'
} as const

export const COOKIE_OPTIONS = {
  path: '/',
  maxAge: 60 * 60 * 24 * 30,
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production'
} as const
