/*
 * Offline mode: the service worker (public/sw.js) keeps the app's pages and files on the device; the coach's
 * data, the admin's content and the drill details are kept in IndexedDB (kv.ts) and synced when the
 * internet is back. This module only tells the UI whether we are online and whether the app is
 * already stored for offline use.
 */
import { useSyncExternalStore } from 'react'
import { TAB_PATH } from './routes'

const READY_KEY = 'pf-offline-ready'
let online = typeof navigator === 'undefined' ? true : navigator.onLine
let ready = (() => { try { return localStorage.getItem(READY_KEY) === '1' } catch { return false } })()
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
let snap = { online, ready }
const refresh = () => { snap = { online, ready }; emit() }

export function markOfflineReady() {
  ready = true
  try { localStorage.setItem(READY_KEY, '1') } catch { /* storage unavailable */ }
  refresh()
}

export function initOffline() {
  window.addEventListener('online', () => { online = true; refresh() })
  window.addEventListener('offline', () => { online = false; refresh() })
  if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => { /* the app works without it, only not offline after a reload */ })
    navigator.serviceWorker.ready.then((reg) => {
      const files = performance.getEntriesByType('resource').map((r) => r.name).filter((u) => u.startsWith(location.origin + '/_next/static/'))
      reg.active?.postMessage({ keep: [...new Set([location.pathname, ...Object.values(TAB_PATH), ...files])] })
      markOfflineReady()
    }).catch(() => { /* no SW */ })
  }
}

export const useOffline = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l) } }, () => snap)
