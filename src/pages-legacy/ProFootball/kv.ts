/*
 * Device storage for the big records: the coach's data, sync bookkeeping, the admin's content
 * and the drill details.
 *
 * They used to live in localStorage, which holds only about 5 MB per site: a coach with ~100
 * players with photos filled it, and every later save failed without a word. IndexedDB holds
 * hundreds of megabytes, so these records live there now.
 *
 * IndexedDB is asynchronous, but the rest of the app reads its records synchronously at start.
 * So initKV() loads every record into memory once, before the app modules run (see main.tsx);
 * after that kvGet() answers from memory and kvSet() updates memory at once and writes to the
 * database in the background. Records still in localStorage from an older version are moved over
 * on the first start and then removed from localStorage.
 *
 * If IndexedDB cannot be opened (some private-browsing modes), records stay in localStorage as
 * before. Either way, a save the device refuses (storage full) is reported through
 * useStorageProblem() so the app can tell the coach instead of losing edits silently.
 */
import { useSyncExternalStore } from 'react'

export const KV_KEYS = ['pf-data-v1', 'pf-sync-v1', 'pf-content-v1', 'pf-access-v1', 'pf-details-v1', 'pf-kept-v1'] as const
export type KvKey = (typeof KV_KEYS)[number]

const DB_NAME = 'pro-football'
const STORE = 'kv'

let db: IDBDatabase | null = null
const mem = new Map<KvKey, unknown>()

/* ---------- "storage full" signal for the UI ----------
   Tracked per record: a small record saving fine must not hide that a big one failed. */
export type StorageProblem = 'full' | null
let problem: StorageProblem = null
const failing = new Set<KvKey>()
const listeners = new Set<() => void>()
function markSaved(keys: KvKey[], ok: boolean) {
  for (const k of keys) { if (ok) failing.delete(k); else failing.add(k) }
  const p: StorageProblem = failing.size ? 'full' : null
  if (p === problem) return
  problem = p
  listeners.forEach((l) => l())
}
export const getStorageProblem = () => problem
export const useStorageProblem = () =>
  useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l) } }, () => problem)

const isQuota = (e: unknown) => {
  const n = (e as { name?: string } | null)?.name
  return n === 'QuotaExceededError' || n === 'NS_ERROR_DOM_QUOTA_REACHED'
}

/* ---------- IndexedDB helpers ---------- */
/** The phone's storage did not answer (iOS does this at times). Not "no storage": the records may be there, so the app must not start empty. */
export class StorageHang extends Error {}
function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    setTimeout(reject, 8000, new StorageHang())
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => { req.result.createObjectStore(STORE) }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
    req.onblocked = () => reject(new Error('blocked'))
  })
}

function readAll(d: IDBDatabase): Promise<Map<string, unknown>> {
  return new Promise((resolve, reject) => {
    const out = new Map<string, unknown>()
    const tx = d.transaction(STORE, 'readonly')
    const cur = tx.objectStore(STORE).openCursor()
    cur.onsuccess = () => {
      const c = cur.result
      if (c) { out.set(String(c.key), c.value); c.continue() }
    }
    tx.oncomplete = () => resolve(out)
    tx.onerror = () => reject(tx.error)
  })
}

function putMany(d: IDBDatabase, entries: [KvKey, unknown][]): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = d.transaction(STORE, 'readwrite')
    const st = tx.objectStore(STORE)
    for (const [k, v] of entries) {
      if (v === undefined) st.delete(k)
      else st.put(v, k)
    }
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error)
  })
}

const lsRead = (k: string): unknown => {
  try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : undefined } catch { return undefined }
}

/** Load every record into memory. Call once, before importing the modules that read records. */
export async function initKV(): Promise<void> {
  try {
    if (typeof indexedDB === 'undefined') throw new Error('no indexedDB')
    db = await openDb()
    const stored = await readAll(db)
    const moved: [KvKey, unknown][] = []
    for (const k of KV_KEYS) {
      if (stored.has(k)) { mem.set(k, stored.get(k)); continue }
      const old = lsRead(k)
      if (old !== undefined) { mem.set(k, old); moved.push([k, old]) }
    }
    if (moved.length) {
      await putMany(db, moved)
      // only after the copy is safely in IndexedDB: free the localStorage space
      for (const [k] of moved) { try { localStorage.removeItem(k) } catch { /* ignore */ } }
    }
    db.onversionchange = () => { db?.close(); db = null }
  } catch (e) {
    db = null
    if (e instanceof StorageHang) throw e
    for (const k of KV_KEYS) { const v = lsRead(k); if (v !== undefined) mem.set(k, v) }
  }
  // Ask the browser not to clear this site's storage when the device runs low (best effort).
  try { void navigator.storage?.persist?.() } catch { /* not supported */ }
}

export function kvGet<T>(key: KvKey): T | null {
  return (mem.get(key) as T | undefined) ?? null
}

/* Writes are batched per tick: several saves of the same record in a row become one write,
   and the newest value is what gets stored. */
const pending = new Map<KvKey, unknown>()
let flushing: Promise<void> | null = null
let scheduled = false

async function flush() {
  scheduled = false
  if (!db || !pending.size) return
  const batch = [...pending.entries()]
  pending.clear()
  const keys = batch.map(([k]) => k)
  try {
    await putMany(db, batch)
    markSaved(keys, true)
  } catch (e) {
    // keep the newest values queued so the next save tries again
    for (const [k, v] of batch) if (!pending.has(k)) pending.set(k, v)
    if (isQuota(e)) markSaved(keys, false)
  }
}

function schedule() {
  if (scheduled) return
  scheduled = true
  queueMicrotask(() => { flushing = (flushing ?? Promise.resolve()).then(flush) })
}

/** Save a record: memory at once, the device in the background. */
export function kvSet(key: KvKey, value: unknown): void {
  mem.set(key, value)
  if (db) {
    // IndexedDB copies the value when it is written; a JSON round-trip here snapshots it now,
    // so later in-place changes of the same object cannot slip into an older write.
    pending.set(key, value === undefined ? undefined : JSON.parse(JSON.stringify(value)))
    schedule()
    return
  }
  try {
    if (value === undefined) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
    markSaved([key], true)
  } catch (e) {
    if (isQuota(e)) markSaved([key], false)
  }
}

/** Wait until every queued save has reached the device (used by tests and before unload). */
export async function kvFlush(): Promise<void> {
  if (scheduled) await new Promise<void>((r) => queueMicrotask(r))
  await flushing
  if (pending.size) await flush()
}

/** What the device holds right now: another tab may have saved since this one started. */
export async function kvReadFresh(): Promise<Map<string, unknown>> {
  await kvFlush()
  if (db) return readAll(db)
  return new Map(KV_KEYS.map((k) => [k, lsRead(k)]))
}

/** True when records are kept in IndexedDB (false: the localStorage fallback). */
export const kvUsesIndexedDB = () => db !== null
