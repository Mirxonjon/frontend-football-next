/*
 * Sync of the coach's data with the Coach Hub server (GET /me/murabbiy/snapshot, POST /me/murabbiy/push).
 * The merge rules live in syncCore.ts (unchanged from PF); this file only moves rows to and from
 * the server.
 *
 * - Every local edit is saved on the device first, so the app works without internet.
 * - Changed items are uploaded shortly after the edit (or when the internet comes back); a failed
 *   upload stays queued (meta.dirty) and is retried — nothing is dropped silently.
 * - The account is the Coach Hub one (token in localStorage); signing in/out happens on Coach Hub.
 *   Each account has its own copy: when the account changes, edits that were not sent yet are put
 *   aside on the device (pf-kept-v1) and come back when that coach signs in again.
 * - Several tabs share one copy: every change goes to the other tabs item by item, and only one tab
 *   talks to the server at a time.
 */
import { useSyncExternalStore } from 'react'
import FT_API from '@/api/api'
import { tokens } from '@/api/tokens'
import { getStorageProblem, kvFlush, kvGet, kvReadFresh, kvSet } from './kv'
import { clearLocal, getData, replaceFromRemote, setLocalChangeHandler, setWriteGuard } from './store'
import { emptyData } from './sample'
import type { AppData } from './types'
import {
  adoptUntracked, applyPatch, applyRows, diffState, emptyMeta, keyOf, markPushed, markRefused, pendingCount, recordChanges,
  refusedCount, rowsToPush, splitKey,
  type Meta, type PatchEntry, type Row,
} from './syncCore'

const DATA_KEY = 'pf-data-v1'
const META_KEY = 'pf-sync-v1'
const KEPT_KEY = 'pf-kept-v1'
const BATCH = 300

/* ---------- observable state for the UI ---------- */
export type SyncState = 'disabled' | 'signedOut' | 'syncing' | 'synced' | 'offline' | 'error'
interface State { status: SyncState; email: string | null; pending: number; /** names of the records the server did not accept */ refused: string[]; lastSync: number | null }
let state: State = { status: 'signedOut', email: null, pending: 0, refused: [], lastSync: null }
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
  share()
  showCounts()
}
function showCounts() {
  const refused = Object.keys(meta.bad ?? {}).map(labelOf)
  if (state.pending !== pendingCount(meta) || state.refused.join() !== refused.join()) set({ pending: pendingCount(meta), refused })
}
/** What the coach calls this record. */
function labelOf(key: string): string {
  const [kind, id] = splitKey(key)
  const arr = (getData() as unknown as Record<string, unknown>)[kind]
  const x = (Array.isArray(arr) ? arr.find((i) => (typeof i === 'string' ? i : i?.id) === id) : null) as Record<string, unknown> | string | null
  if (typeof x === 'string' || !x) return id
  const n = (x.name ?? x.goal ?? x.rival) as string | { uz?: string; ru?: string } | undefined
  return [typeof n === 'object' ? n?.uz || n?.ru : n, x.date].filter(Boolean).join(', ') || id
}

/* ---------- the same coach in several tabs ---------- */
let channel: BroadcastChannel | null = null
const copyOf = (m: Meta): Meta => ({ ...m, clock: { ...m.clock }, dead: { ...m.dead }, dirty: { ...m.dirty }, srv: { ...m.srv }, bad: { ...m.bad } })
/** the state the other tabs know about */
let told: { data: AppData; meta: Meta } | null = null
const rememberTold = () => { if (channel) told = { data: getData(), meta: copyOf(meta) } }
function share() {
  if (!channel || !told) return
  const patch = diffState(told.data, told.meta, getData(), meta)
  if (patch.length) channel.postMessage({ user: userId, patch })
  rememberTold()
}
function take(patch: PatchEntry[]) {
  if (!patch.length) return
  const next = applyPatch(getData(), meta, patch)
  if (next) replaceFromRemote(next)
  kvSet(META_KEY, meta)
  showCounts()
}
/** Catch up with what other tabs saved while this one was asleep. */
async function takeFromDevice() {
  try {
    const kv = await kvReadFresh()
    const d = kv.get(DATA_KEY) as AppData | undefined
    const m = kv.get(META_KEY) as Meta | undefined
    if (!d || m?.v !== 1 || m.user !== userId) return
    take(diffState(getData(), meta, d, { ...emptyMeta(), ...m }))
    rememberTold()
  } catch { /* the copy in memory is used */ }
}
/* ---------- edits the device storage has not finished writing ----------
   IndexedDB drops a write when the page closes at that very moment. localStorage writes at once, so each
   edit waits there until the real save is done; what is left behind is taken over on the next start. */
const JOURNAL = 'pf-journal-'
const journalKey = JOURNAL + Math.random().toString(36).slice(2)
let unsaved: PatchEntry[] = []
function noteEdit(patch: PatchEntry[]) {
  const mine = [...unsaved.filter((e) => !patch.some((p) => p.k === e.k)), ...patch]
  unsaved = mine
  try { localStorage.setItem(journalKey, JSON.stringify({ user: userId, patch: mine })) } catch { /* full: IndexedDB still has it */ }
}
function editSaved() {
  const mine = unsaved
  void kvFlush().then(() => {
    if (unsaved !== mine || getStorageProblem()) return
    unsaved = []
    localStorage.removeItem(journalKey)
  }).catch(() => { /* the note stays for the next start */ })
}
function takeNotes(id: string) {
  const found: string[] = []
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(JOURNAL)) continue
      const note = JSON.parse(localStorage.getItem(key) ?? 'null') as { user: string; patch: PatchEntry[] } | null
      if (note?.user !== id) continue
      const next = applyPatch(getData(), meta, note.patch)
      if (next) replaceFromRemote(next)
      found.push(key)
    }
  } catch { /* storage unavailable or a broken note */ }
  if (found.length) { kvSet(META_KEY, meta); void kvFlush().then(() => { if (!getStorageProblem()) found.forEach((k) => localStorage.removeItem(k)) }) }
}

/** One tab at a time talks to the server. */
const exclusive = (fn: () => Promise<void>): Promise<void> =>
  navigator.locks ? (navigator.locks.request('pf-sync', fn) as unknown as Promise<void>) : fn()

/** Whose token it is: another tab may be signing in as somebody else right now. */
function tokenUser(): string | null {
  try {
    const p = tokens.access!.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const { sub } = JSON.parse(atob(p)) as { sub?: number | string }
    return sub === undefined ? null : String(sub)
  } catch { return null }
}

/** The signed-in Coach Hub user, from what the login page stored. */
function account(): { id: string; shown: string } | null {
  if (!tokens.access) return null
  try {
    const u = JSON.parse(localStorage.getItem('user') || 'null') as { id?: number; email?: string; phone?: string; firstName?: string; lastName?: string } | null
    if (!u?.id || (tokenUser() ?? String(u.id)) !== String(u.id)) return null
    const name = [u.firstName, u.lastName].filter(Boolean).join(' ')
    return { id: String(u.id), shown: u.email || name || u.phone || 'Pro Football' }
  } catch { return null }
}

let userId: string | null = null
let pushTimer: ReturnType<typeof setTimeout> | undefined
let running: Promise<void> | null = null
/** what is waiting to run: only an upload, or a full round (download, then upload) */
let queued: 'push' | 'full' | null = null

/** True while this tab still belongs to the signed-in coach; otherwise it starts again for the new account. */
function stillMine(): boolean {
  if (!userId) return false
  if (account()?.id === userId) return true
  userId = null
  clearTimeout(pushTimer)
  location.reload()
  return false
}

const failed = () => set({ status: navigator.onLine ? 'error' : 'offline' })
const done = () => set({ status: pendingCount(meta) ? 'syncing' : refusedCount(meta) ? 'error' : 'synced', lastSync: Date.now() })

async function pull(): Promise<boolean> {
  if (!stillMine()) return false
  let rows: Row[]
  try { rows = (await FT_API.get('me/murabbiy/snapshot')).data.data as Row[] } catch { return false }
  if (!stillMine()) return false
  const seen = new Set(rows.map((r) => keyOf(r.kind, r.id)))
  // The snapshot is complete: a tracked item it no longer has was deleted on the server
  // (another device or the old pages) — unless it is a local edit the server does not have.
  const gone: Row[] = Object.keys(meta.clock).filter((k) => !seen.has(k) && !meta.dirty[k] && !meta.bad?.[k]).map((k) => {
    const [kind, id] = splitKey(k)
    return { kind, id, data: null, deleted: true, updated_at: meta.clock[k] }
  })
  const next = applyRows(getData(), meta, [...rows, ...gone])
  if (next) replaceFromRemote(next)
  saveMeta()
  return true
}

async function send(rows: Row[]) {
  const t0 = Date.now()
  const r = (await FT_API.post('me/murabbiy/push', { rows })).data.data as { at?: number; rejected?: { kind: string; id: string }[] }
  if (r.at) meta.skew = Math.round(r.at - (t0 + Date.now()) / 2)
  return r
}

async function push(): Promise<boolean> {
  if (!stillMine()) return false
  const rows = rowsToPush(getData(), meta)
  saveMeta()
  for (let i = 0; i < rows.length; i += BATCH) {
    const part = rows.slice(i, i + BATCH)
    if (!stillMine()) return false
    try {
      const r = await send(part)
      markRefused(meta, part, r.rejected ?? [])
      markPushed(meta, part, r.at)
    } catch { return false }
    saveMeta()
  }
  return true
}

/**
 * Calls are queued, never parallel: two uploads at once would send the same new record twice.
 * `leaving`: the page may close any moment, so other tabs are not waited for (the server takes one upload at a time anyway).
 */
function round(kind: 'push' | 'full', leaving = false): Promise<void> {
  if (!userId) return Promise.resolve()
  if (queued !== 'full') queued = kind
  running ??= (leaving ? (fn: () => Promise<void>) => fn() : exclusive)(async () => {
    while (queued) {
      const full = queued === 'full'
      queued = null
      set({ status: 'syncing' })
      if (full) await takeFromDevice()
      const ok = (!full || (await pull())) && (await push())
      if (!ok) { queued = null; if (userId) failed(); break }
      done()
    }
  }).catch(() => failed()).finally(() => { running = null; if (queued) void round(queued) })
  return running
}

/** One full round: download what changed, then upload local changes. */
export const syncNow = () => round('full')

function pushSoon() {
  clearTimeout(pushTimer)
  pushTimer = setTimeout(() => void round('push'), 700)
}

/** The account on this device changed: its unsent edits wait here for that coach, the rest is on the server. */
type Kept = Record<string, { data: AppData; meta: Meta }>
function putAside() {
  if (meta.user && (pendingCount(meta) || refusedCount(meta))) kvSet(KEPT_KEY, { ...kvGet<Kept>(KEPT_KEY), [meta.user]: { data: getData(), meta } })
  clearLocal()
  meta = emptyMeta()
}
function takeBack(id: string) {
  const { [id]: mine, ...rest } = kvGet<Kept>(KEPT_KEY) ?? {}
  if (!mine) return
  const next = applyPatch(getData(), meta, diffState(emptyData(), emptyMeta(), mine.data, { ...emptyMeta(), ...mine.meta }))
  if (next) replaceFromRemote(next)
  meta.skew = mine.meta.skew
  kvSet(KEPT_KEY, Object.keys(rest).length ? rest : undefined)
}

export function initSync() {
  // Track every local edit, even before signing in, so nothing is missed later.
  setLocalChangeHandler((prev, next) => {
    const before = copyOf(meta)
    if (!recordChanges(prev, next, meta)) return
    noteEdit(diffState(prev, before, next, meta))
    saveMeta()
    editSaved()
    pushSoon()
  })
  showCounts()
  // Without a Coach Hub account the coach can look around (Bugun, Mashqlar, Bilim) but not create:
  // an edit opens the sign-in window instead, so nothing is kept on a device without an owner.
  setWriteGuard(() => {
    if (userId) return stillMine()
    window.dispatchEvent(new Event('pf-open-account'))
    return false
  })
  const acc = account()
  if (!acc) {
    // Signed out on Coach Hub (or never signed in): the previous account's data must not stay here.
    if (meta.user) { putAside(); saveMeta() }
    set({ status: 'signedOut', email: null })
    return
  }
  if (meta.user && meta.user !== acc.id) {
    // Another account used this device before: do not mix its data into this account.
    putAside()
  }
  if (meta.user !== acc.id) takeBack(acc.id)
  meta.user = acc.id
  takeNotes(acc.id)
  // ask the server once more about the records it refused before (its rules may have changed)
  for (const k of Object.keys(meta.bad ?? {})) meta.dirty[k] = true
  meta.bad = {}
  adoptUntracked(getData(), meta)
  saveMeta()
  userId = acc.id
  set({ email: acc.shown, status: 'syncing' })
  if (typeof BroadcastChannel !== 'undefined') {
    channel = new BroadcastChannel('pf-sync')
    rememberTold()
    channel.onmessage = (e: MessageEvent<{ user: string; patch: PatchEntry[] }>) => {
      if (!userId || e.data.user !== userId) return
      take(e.data.patch)
      rememberTold()
    }
  }
  // signed out or in as somebody else in another tab
  window.addEventListener('storage', (e) => { if (userId && (e.key === null || e.key === 'user' || e.key === 'token')) setTimeout(stillMine, 500) }) // the login page writes the token first, then the user
  send([]).then(() => kvSet(META_KEY, meta)).catch(() => { /* offline: the last known clock difference is used */ }) // learns the server's clock
  syncNow()
  window.addEventListener('online', () => syncNow())
  window.addEventListener('offline', () => { if (userId) set({ status: 'offline' }) })
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') syncNow()
    else { clearTimeout(pushTimer); void round('push', true) } // leaving the app: send what is queued now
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
  if ((pendingCount(meta) || refusedCount(meta)) && !force) return 'pending'
  try { await FT_API.post('auth/logout') } catch { /* best effort, the token is dropped anyway */ }
  userId = null // first: clearing the token must not restart this tab halfway
  tokens.clear()
  clearLocal()
  meta = emptyMeta()
  saveMeta()
  set({ status: 'signedOut', email: null })
  return null
}
