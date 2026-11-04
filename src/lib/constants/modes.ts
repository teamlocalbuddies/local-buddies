export const MODES = ['traveler', 'local'] as const

export type Mode = (typeof MODES)[number]

export const MODE_COOKIE_NAME = 'mode'

export const MODE_COOKIE_OPTIONS = {
  path: '/',
  maxAge: 60 * 60 * 24 * 30,
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production'
} as const
