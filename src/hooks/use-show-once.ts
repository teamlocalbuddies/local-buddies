'use client'

import { useState, useSyncExternalStore } from 'react'

type StorageKind = 'local' | 'session'

function getStorage(kind: StorageKind) {
  return kind === 'session' ? sessionStorage : localStorage
}

function hasSeen(key: string, kind: StorageKind) {
  try {
    return getStorage(kind).getItem(key) !== null
  } catch {
    return true
  }
}

export function markAsSeen(key: string, kind: StorageKind = 'local') {
  try {
    getStorage(kind).setItem(key, '1')
  } catch {}
}

function subscribe() {
  return () => {}
}

// Opens once per browser (`local`) or once per tab session (`session`): `key` is saved when it's closed.
// `openOnServer` renders it in the server HTML too (hide it before paint for people who saw it).
export function useShowOnce(key: string, kind: StorageKind = 'local', openOnServer = false) {
  const notSeenYet = useSyncExternalStore(
    subscribe,
    () => !hasSeen(key, kind),
    () => openOnServer
  )
  const [closed, setClosed] = useState(false)

  function close() {
    markAsSeen(key, kind)
    setClosed(true)
  }

  return { open: notSeenYet && !closed, close }
}
