// The characters users can pick instead of a photo (public/avatars/<code>.png). Only the code is
// saved, in UserProfile.avatarCode. Never rename or remove a code that users may have saved.
export const AVATAR_CODES = ['dog', 'crocodile', 'cat', 'fox', 'panda', 'rabbit'] as const

export type AvatarCode = (typeof AVATAR_CODES)[number]

export function getAvatarSrc(code: AvatarCode) {
  return `/avatars/${code}.png`
}

/** "fox" → "Fox": the name shown to screen readers. */
export function getAvatarLabel(code: AvatarCode) {
  return code.charAt(0).toUpperCase() + code.slice(1)
}

function isAvatarCode(code: string): code is AvatarCode {
  return AVATAR_CODES.includes(code as AvatarCode)
}

/** The character the user picked, or a default one picked from their id when they have none. */
export function getAvatarCode(userId: string, avatarCode?: string | null): AvatarCode {
  if (avatarCode && isAvatarCode(avatarCode)) return avatarCode
  const sum = [...userId].reduce((total, char) => total + char.charCodeAt(0), 0)
  return AVATAR_CODES[sum % AVATAR_CODES.length]
}
