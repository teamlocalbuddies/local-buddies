import { NextResponse, type NextRequest } from 'next/server'
import { getSessionCookie } from 'better-auth/cookies'

// Optimistic check only: it looks for the session cookie, it does NOT validate it.
// Real protection happens in each page/action with `requireSession()` from '@/lib/session'.
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return NextResponse.next()
}

// Add every protected page path here (and also call `requireSession()` in the page).
// API routes are not listed: they check the session themselves and return 401.
export const config = {
  matcher: ['/users/:path*']
}
