/*
 * Sync of the coach's data with the Coach Hub server (GET /me/murabbiy/snapshot, POST /me/murabbiy/push).
 * The merge rules live in syncCore.ts (unchanged from PF); this file only moves rows to and from
 * the server.
 *
 * - Every local edit is saved on the device first, so the app works without internet.
 * - Changed items are uploaded shortly after the edit (or when the internet comes back); a failed
 *   upload stays queued (meta.dirty) and is retried — nothing is dropped silently.
 * - The account is the Coach Hub one (token in localStorage); signing in/out happens on Coach Hub.
 */
import { useSyncExternalStore } from 'react'
import FT_API from '@/api/api'
import { tokens } from '@/api/tokens'
import { kvGet, kvSet } from './kv'
import { clearLocal, getData, replaceFromRemote, setLocalChangeHandler, setWriteGuard } from './store'
import {
  adoptUntracked, applyRows, emptyMeta, keyOf, markPushed, pendingCount, recordChanges, rowsToPush,
  type Meta, type Row,
} from './syncCore'

const META_KEY = 'pf-sync-v1'
const BATCH = 300

/* ---------- observable state for the UI ---------- */
export type SyncState = 'disabled' | 'signedOut' | 'syncing' | 'synced' | 'offline' | 'error'
interface State { status: SyncState; email: string | null; pending: number; lastSync: number | null }
let state: State = { status: 'signedOut', email: null, pending: 0, lastSync: null }
const listeners = new Set<() => void>()
const set = (s: Partial<State>) => { state = { ...state, ...s }; listeners.forEach((l) => l()) }
export const useSync = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l) } }, () => state, () => state)

/* ---------- per-device sync bookkeeping ---------- */
function loadMeta(): Meta {
  try {
    const m = kvGet<Meta>(META_KEY)
    if (m && m.v === 1) return { ...emptyMeta(), ...m }
  } catch { /* ignore */ }
  return emptyMeta()
}
let meta: Meta = loadMeta()
function saveMeta() {
  kvSet(META_KEY, meta)
  if (state.pending !== pendingCount(meta)) set({ pending: pendingCount(meta) })
}

/** The signed-in Coach Hub user, from what the login page stored. */
function account(): { id: string; shown: string } | null {
  if (!tokens.access) return null
  try {
    const u = JSON.parse(localStorage.getItem('user') || 'null') as { id?: number; email?: string; phone?: string; firstName?: string; lastName?: string } | null
    if (!u?.id) return null
    const name = [u.firstName, u.lastName].filter(Boolean).join(' ')
    return { id: String(u.id), shown: u.email || name || u.phone || 'Pro Football' }
  } catch { return null }
}

let userId: string | null = null
let pushTimer: ReturnType<typeof setTimeout> | undefined
let running: Promise<void> | null = null
let again = false

const failed = () => set({ status: navigator.onLine ? 'error' : 'offline' })
const done = () => set({ status: pendingCount(meta) ? 'syncing' : 'synced', lastSync: Date.now() })

/** Key order independent JSON, so the server's copy of an unchanged item compares equal. */
const stable = (v: unknown): string =>
  Array.isArray(v) ? '[' + v.map(stable).join(',') + ']'
    : v && typeof v === 'object' ? '{' + Object.keys(v).filter((k) => (v as Record<string, unknown>)[k] !== undefined).sort().map((k) => JSON.stringify(k) + ':' + stable((v as Record<string, unknown>)[k])).join(',') + '}'
      : JSON.stringify(v)

function localItem(kind: string, id: string): unknown {
  const arr = (getData() as unknown as Record<string, unknown>)[kind]
  return Array.isArray(arr) ? arr.find((x) => (typeof x === 'string' ? x : (x as { id?: string })?.id) === id) : undefined
}

async function pull(): Promise<boolean> {
  if (!userId) return false
  let rows: Row[]
  try { rows = (await FT_API.get('me/murabbiy/snapshot')).data.data as Row[] } catch { return false }
  const seen = new Set<string>()
  const changedRows: Row[] = []
  for (const r of rows) {
    const k = keyOf(r.kind, r.id)
    seen.add(k)
    const mine = localItem(r.kind, r.id)
    if (mine !== undefined && stable(mine) === stable(r.data)) { if (meta.clock[k] === undefined) meta.clock[k] = Number(r.updated_at); continue }
    changedRows.push(r)
  }
  // The snapshot is complete: a tracked item it no longer has was deleted on the server
  // (another device or the old pages) — unless it is a local edit still waiting to be sent.
  for (const k of Object.keys(meta.clock)) {
    if (seen.has(k) || meta.dirty[k]) continue
    const i = k.indexOf(':')
    changedRows.push({ kind: k.slice(0, i), id: k.slice(i + 1), data: null, deleted: true, updated_at: meta.clock[k] })
  }
  const next = applyRows(getData(), meta, changedRows)
  if (next) replaceFromRemote(next)
  saveMeta()
  return true
}

async function push(): Promise<boolean> {
  if (!userId) return false
  const rows = rowsToPush(getData(), meta)
  saveMeta()
  for (let i = 0; i < rows.length; i += BATCH) {
    const part = rows.slice(i, i + BATCH)
    try { await FT_API.post('me/murabbiy/push', { rows: part }) } catch { return false }
    markPushed(meta, part)
    saveMeta()
  }
  return true
}

/** One full round: download what changed, then upload local changes. Calls are queued, never parallel. */
export function syncNow(): Promise<void> {
  if (!userId) return Promise.resolve()
  if (running) { again = true; return running }
  running = (async () => {
    do {
      again = false
      set({ status: 'syncing' })
      const ok = (await pull()) && (await push())
      if (!ok) { failed(); break }
      done()
    } while (again)
  })().finally(() => { running = null })
  return running
}

function pushSoon() {
  clearTimeout(pushTimer)
  pushTimer = setTimeout(async () => {
    if (!userId) return
    if (running) { again = true; return }
    set({ status: 'syncing' })
    if (await push()) done(); else failed()
  }, 700)
}

export function initSync() {
  // Track every local edit, even before signing in, so nothing is missed later.
  setLocalChangeHandler((prev, next) => {
    if (recordChanges(prev, next, meta)) { saveMeta(); pushSoon() }
  })
  state = { ...state, pending: pendingCount(meta) }
  // Without a Coach Hub account the coach can look around (Bugun, Mashqlar, Bilim) but not create:
  // an edit opens the sign-in window instead, so nothing is kept on a device without an owner.
  setWriteGuard(() => {
    if (userId) return true
    window.dispatchEvent(new Event('pf-open-account'))
    return false
  })
  const acc = account()
  if (!acc) {
    // Signed out on Coach Hub (or never signed in): the previous account's data must not stay here.
    if (meta.user) { clearLocal(); meta = emptyMeta(); saveMeta() }
    set({ status: 'signedOut', email: null })
    return
  }
  if (meta.user && meta.user !== acc.id) {
    // Another account used this device before: do not mix its data into this account.
    clearLocal()
    meta = emptyMeta()
  }
  meta.user = acc.id
  adoptUntracked(getData(), meta)
  saveMeta()
  userId = acc.id
  set({ email: acc.shown, status: 'syncing' })
  syncNow()
  window.addEventListener('online', () => syncNow())
  window.addEventListener('offline', () => { if (userId) set({ status: 'offline' }) })
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') syncNow()
    else clearTimeout(pushTimer), void push() // leaving the app: send what is queued now
  })
}

/** Coach Hub sign-in page; comes back here afterwards. */
export function signInUrl() {
  return '/login?next=' + encodeURIComponent(location.pathname + location.search)
}

/** Upload what is left, then sign out of Coach Hub and clear this device. Refuses if changes could not be saved yet. */
export async function signOut(force = false): Promise<'pending' | null> {
  clearTimeout(pushTimer)
  await syncNow()
  if (pendingCount(meta) && !force) return 'pending'
  try { await FT_API.post('auth/logout') } catch { /* best effort, the token is dropped anyway */ }
  tokens.clear()
  clearLocal()
  meta = emptyMeta()
  saveMeta()
  userId = null
  set({ status: 'signedOut', email: null })
  return null
}
