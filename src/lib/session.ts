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
// | /admin page or admin action            | `await requireAdmin()`                            |
// | Protected API route (route.ts)         | `getSession()` + return 401 (see app/api/me)      |
// | Page that works logged in AND out      | `getSession()` and check for `null`               |
// | Client Component                       | `authClient.useSession()` from '@/lib/auth-client' |

/** Returns the current session, or `null` when nobody is logged in. */
export async function getSession() {
  return auth.api.getSession({ headers: await headers() })
}

/**
 * Returns the current session or redirects to /login. Use it in protected pages and actions.
 * Suspended accounts (`status: 'SUSPENDED'`) are sent to /account-suspended instead.
 */
export async function requireSession() {
  const session = await getSession()
  if (!session) redirect('/login')
  if (session.user.status === 'SUSPENDED') redirect('/account-suspended')
  return session
}

/**
 * Like requireSession(), but only for approved local guides (`localGuideStatus: 'APPROVED'`).
 * Everyone else is sent to /onboarding/verify-id. Use it in every /local page and every local
 * guide Server Action.
 */
export async function requireLocalGuide() {
  const session = await requireSession()
  if (session.user.localGuideStatus !== 'APPROVED') redirect('/onboarding/verify-id')
  return session
}

/**
 * Like requireSession(), but only for admins (`role: 'ADMIN'`). Everyone else sees
 * /not-authorized. Use it in every /admin page (layouts alone aren't enough) and every admin
 * Server Action.
 */
export async function requireAdmin() {
  const session = await requireSession()
  if (session.user.role !== 'ADMIN') redirect('/not-authorized')
  return session
}
