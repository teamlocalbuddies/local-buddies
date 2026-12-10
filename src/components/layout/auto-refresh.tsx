'use client'

import { useEffect, useTransition } from 'react'
import { useRouter } from 'next/navigation'

type AutoRefreshProps = {
  // How often to reload the page's data, in milliseconds.
  intervalMs: number
}

/**
 * Keeps a page "live" by re-running its Server Components every few seconds (polling), so new
 * data shows up without a manual refresh. Used by the meetup chat for new messages.
 *
 * - Only reloads the server data: what the user is typing and scroll positions are kept.
 * - Pauses while the tab is hidden (no requests in the background) and refreshes as soon as the
 *   tab is visible again.
 * - Skips a tick if the previous refresh hasn't finished yet.
 * - Skips refreshing while offline (a failed refresh would replace the page with the error
 *   screen) and refreshes as soon as the connection is back.
 *
 * Polling instead of WebSockets: Vercel functions can't keep a socket open. If we ever need
 * instant updates, a hosted service (Pusher, Ably) can tell the page *when* to refresh instead.
 */
export function AutoRefresh({ intervalMs }: AutoRefreshProps) {
  const router = useRouter()
  const [refreshing, startTransition] = useTransition()

  useEffect(() => {
    function refresh() {
      if (document.visibilityState !== 'visible' || !navigator.onLine || refreshing) return
      startTransition(() => router.refresh())
    }

    const timer = setInterval(refresh, intervalMs)
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('online', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('online', refresh)
    }
  }, [intervalMs, refreshing, router])

  return null
}
