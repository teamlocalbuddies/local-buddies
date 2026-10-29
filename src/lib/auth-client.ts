import { createAuthClient } from 'better-auth/react'

// Browser-side auth client for Client Components ('use client'), e.g.:
//   const { data: session, isPending } = authClient.useSession()
// Use it only to adapt the UI (show/hide things). Real access checks must happen on the
// server with requireSession()/getSession() from '@/lib/session'.
export const authClient = createAuthClient()
