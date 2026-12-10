export const MIN_AGE = 18

export function getLatestBirthDate(today = new Date()) {
  const date = new Date(
    Date.UTC(today.getUTCFullYear() - MIN_AGE, today.getUTCMonth(), today.getUTCDate())
  )
  return date.toISOString().slice(0, 10)
}

export function isOldEnough(dateOfBirth: string) {
  return dateOfBirth <= getLatestBirthDate()
}
