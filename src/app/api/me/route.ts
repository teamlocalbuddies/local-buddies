import { NextResponse } from 'next/server'
import { getSession } from '@/lib/session'

// Example of a protected API route: GET /api/me returns the logged-in user.
//
// Only create API routes for callers outside our own pages (mobile app, webhooks, fetch from a
// Client Component that can't use a Server Action). Our pages read data with Prisma directly.
//
// In API routes use getSession() and return 401 — NOT requireSession(), which redirects to an
// HTML page and would confuse a fetch() caller.
export async function GET() {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id, name, email } = session.user
  return NextResponse.json({ id, name, email })
}
