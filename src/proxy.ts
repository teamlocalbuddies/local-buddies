import { NextResponse, type NextRequest } from 'next/server'
import { getSessionCookie } from 'better-auth/cookies'

// Only checks that the cookie exists. Real protection is requireSession() in each page.
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return NextResponse.next()
}

// Add every protected page path here (and also call `requireSession()` in the page).
export const config = {
  matcher: [
    '/users/:path*',
    '/onboarding/:path*',
    '/traveler/:path*',
    '/local/:path*',
    '/profile/:path*',
    '/badges/:path*',
    '/avatar/:path*',
    '/admin',
    '/admin/id-reviews/:path*',
    '/admin/users/:path*',
    '/admin/admins/:path*'
  ]
}
