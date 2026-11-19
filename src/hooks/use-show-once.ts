'use client'

import { useState, useSyncExternalStore } from 'react'

function hasSeen(key: string) {
  try {
    return localStorage.getItem(key) !== null
  } catch {
    return true
  }
}

export function markAsSeen(key: string) {
  try {
    localStorage.setItem(key, '1')
  } catch {}
}

function subscribe() {
  return () => {}
}

// Opens once per browser: `key` is saved in localStorage when it's closed.
export function useShowOnce(key: string) {
  const notSeenYet = useSyncExternalStore(
    subscribe,
    () => !hasSeen(key),
    () => false
  )
  const [closed, setClosed] = useState(false)

  function close() {
    markAsSeen(key)
    setClosed(true)
  }

  return { open: notSeenYet && !closed, close }
}
