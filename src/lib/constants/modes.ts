export const MODES = ['traveler', 'local'] as const

export type Mode = (typeof MODES)[number]
