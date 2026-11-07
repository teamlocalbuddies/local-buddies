// The name shown to other people: the profile's display name, or the account name (User.name)
// while the user has no profile yet. Use User.name only for account things (auth emails, admin).
//
// Select it with: { name: true, profile: { select: { displayName: true } } }
type NamedUser = {
  name: string
  profile: { displayName: string } | null
}

export function getDisplayName(user: NamedUser) {
  return user.profile?.displayName || user.name
}
