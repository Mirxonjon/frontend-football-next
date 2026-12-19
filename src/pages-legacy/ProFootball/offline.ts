/*
 * Offline mode: the service worker (vite-plugin-pwa) keeps the whole app on the device; the coach's
 * data, the admin's content and the drill details are kept in IndexedDB (kv.ts) and synced when the
 * internet is back. This module only tells the UI whether we are online and whether the app is
 * already stored for offline use.
 */
import { useSyncExternalStore } from 'react'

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
  // a service worker that already controls the page means the app is stored
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready.then(() => { if (navigator.serviceWorker.controller) markOfflineReady() }).catch(() => { /* no SW */ })
    navigator.serviceWorker.addEventListener?.('controllerchange', () => markOfflineReady())
  }
}

export const useOffline = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l) } }, () => snap)
