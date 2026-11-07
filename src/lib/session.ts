import 'server-only'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'

// Server-side session helpers. Which one to use:
//
// | Where                                  | Use                                               |
// | -------------------------------------- | ------------------------------------------------- |
// | Protected page / layout                | `await requireSession()`                          |
// | Protected Server Action                | `await requireSession()` as the first line        |
// | /local page or local guide action      | `await requireLocalGuide()`                       |
// | Protected API route (route.ts)         | `getSession()` + return 401 (see app/api/me)      |
// | Page that works logged in AND out      | `getSession()` and check for `null`               |
// | Client Component                       | `authClient.useSession()` from '@/lib/auth-client' |

/** Returns the current session, or `null` when nobody is logged in. */
export async function getSession() {
  return auth.api.getSession({ headers: await headers() })
}

/** Returns the current session or redirects to /login. Use it in protected pages and actions. */
export async function requireSession() {
  const session = await getSession()
  if (!session) redirect('/login')
  return session
}

/**
 * Like requireSession(), but only for approved local guides (`isLocalGuide: true`). Everyone else
 * is sent to ID verification. Use it in every /local page and every local guide Server Action.
 */
export async function requireLocalGuide() {
  const session = await requireSession()
  if (!session.user.isLocalGuide) redirect('/onboarding/verify-id')
  return session
}
