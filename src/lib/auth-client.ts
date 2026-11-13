import { createAuthClient } from 'better-auth/react'
import { inferAdditionalFields } from 'better-auth/client/plugins'
import type { auth } from '@/lib/auth'

// Browser-side auth client for Client Components ('use client'), e.g.:
//   const { data: session, isPending } = authClient.useSession()
// Use it only to adapt the UI (show/hide things). Real access checks must happen on the
// server with requireSession()/getSession() from '@/lib/session'.
export const authClient = createAuthClient({
  // Gives `session.user.role`, `localGuideStatus` and `status` their TypeScript types on the
  // client (they're declared in `user.additionalFields` in src/lib/auth.ts).
  // `import type` is removed at build time, so no server code ends up in the browser.
  plugins: [inferAdditionalFields<typeof auth>()]
})
