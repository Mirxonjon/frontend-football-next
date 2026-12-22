/*
 * Record-level sync logic (no network code here, so it can be tested on its own).
 *
 * Every array in AppData (sessions, players, customDrills, groups, favorites, and any array
 * added later) is synced item by item. An item is an object with a string `id`, or a plain
 * string (then the string is its id). Each item has its own edit time, so a session edited on
 * the phone and a player added on the PC are both kept. When the same item is edited on two
 * devices, the later edit wins (assessments of one player on one day are merged). Deletions are kept as "tombstones" so they reach other devices.
 */
import type { AppData } from './types'

export interface Row {
  kind: string
  id: string
  data: unknown
  deleted: boolean
  updated_at: number
  /** push only: the server version this edit was made on (0 = none seen) */
  base?: number
}

export interface Meta {
  v: 1
  /** Account this device last synced with. */
  user: string | null
  /** Edit time (ms) of each live item, by key. */
  clock: Record<string, number>
  /** Deletion time (ms) of each deleted item, by key. */
  dead: Record<string, number>
  /** Keys changed here and not yet saved on the server. */
  dirty: Record<string, true>
  /** server_at of the newest row already pulled. */
  cursor: string | null
  /** Server version (its updated_at) of each item as last seen here. */
  srv?: Record<string, number>
  /** Items the server refused to store: kept here and shown to the coach, not sent again until edited. */
  bad?: Record<string, true>
  /** Server clock minus this device's clock (ms), so a wrong clock cannot make an old edit win. */
  skew?: number
}

export const emptyMeta = (): Meta => ({ v: 1, user: null, clock: {}, dead: {}, dirty: {}, cursor: null })

type Item = string | { id: string }
type Dict = Record<string, unknown>

export const keyOf = (kind: string, id: string) => kind + ':' + id
export function splitKey(key: string): [string, string] {
  const i = key.indexOf(':')
  return [key.slice(0, i), key.slice(i + 1)]
}

/** Key order independent JSON, so the server's copy of an unchanged item compares equal. */
export const stable = (v: unknown): string =>
  Array.isArray(v) ? '[' + v.map(stable).join(',') + ']'
    : v && typeof v === 'object' ? '{' + Object.keys(v).filter((k) => (v as Dict)[k] !== undefined).sort().map((k) => JSON.stringify(k) + ':' + stable((v as Dict)[k])).join(',') + '}'
      : JSON.stringify(v)

const isItem = (x: unknown): x is Item =>
  typeof x === 'string' || (!!x && typeof x === 'object' && typeof (x as { id?: unknown }).id === 'string')
const idOf = (x: Item) => (typeof x === 'string' ? x : x.id)

/** Names of the synced collections: every array field of AppData. */
export function collections(d: AppData): string[] {
  return Object.keys(d).filter((k) => Array.isArray((d as unknown as Dict)[k]))
}

function itemsOf(d: AppData, kind: string): Map<string, Item> {
  const arr = (d as unknown as Dict)[kind]
  const m = new Map<string, Item>()
  if (Array.isArray(arr)) for (const x of arr) if (isItem(x)) m.set(idOf(x), x)
  return m
}

/** A time for a new local edit that is always later than the item's previous one. */
function stamp(meta: Meta, key: string, now: number) {
  return Math.max(now + (meta.skew ?? 0), (meta.clock[key] ?? meta.dead[key] ?? 0) + 1)
}

/** Record what a local edit changed (prev -> next). Mutates meta. Returns the number of changed items. */
export function recordChanges(prev: AppData, next: AppData, meta: Meta, now = Date.now()): number {
  let n = 0
  const kinds = new Set([...collections(prev), ...collections(next)])
  for (const kind of kinds) {
    const a = itemsOf(prev, kind)
    const b = itemsOf(next, kind)
    if (a === b) continue
    for (const [id, item] of b) {
      const old = a.get(id)
      if (old !== undefined && (old === item || JSON.stringify(old) === JSON.stringify(item))) continue
      const k = keyOf(kind, id)
      meta.clock[k] = stamp(meta, k, now)
      delete meta.dead[k]
      meta.dirty[k] = true
      delete meta.bad?.[k]
      n++
    }
    for (const id of a.keys()) {
      if (b.has(id)) continue
      const k = keyOf(kind, id)
      meta.dead[k] = stamp(meta, k, now)
      delete meta.clock[k]
      meta.dirty[k] = true
      delete meta.bad?.[k]
      n++
    }
  }
  return n
}

/**
 * Items that exist locally but were never tracked (made before signing in, or on an older
 * version of the app) are marked to be uploaded, so the first sign-in merges them with the
 * account instead of losing them.
 */
export function adoptUntracked(d: AppData, meta: Meta, now = Date.now()): number {
  let n = 0
  for (const kind of collections(d)) {
    for (const id of itemsOf(d, kind).keys()) {
      const k = keyOf(kind, id)
      if (meta.clock[k] !== undefined) continue
      // An untouched new device (updatedAt 0) gets the oldest time, so the account's version wins.
      meta.clock[k] = d.updatedAt > 0 ? Math.min(now, d.updatedAt) : 1
      delete meta.dead[k]
      meta.dirty[k] = true
      n++
    }
  }
  return n
}

/** One player assessed on two devices on one day: both sets of values stay, the later edit wins where they differ. */
function mergeEval(server: Dict, mine: Dict, mineLater: boolean): Dict {
  const [a, b] = mineLater ? [server, mine] : [mine, server]
  const both = (k: string) => (a[k] || b[k] ? { [k]: { ...(a[k] as Dict), ...(b[k] as Dict) } } : {})
  return { ...a, ...b, ...both('tests'), ...both('marks') }
}

/**
 * Merge the server's rows into local data. Mutates meta; returns new data if anything changed.
 * An item without an unsent edit simply takes the server's version. An unsent edit stays while the
 * server's version is the one it was made on; if another device changed the item too, the later edit wins.
 */
export function applyRows(d: AppData, meta: Meta, rows: Row[]): AppData | null {
  let out: Dict | null = null
  const srv = (meta.srv ??= {})
  for (const r of rows) {
    const t = Number(r.updated_at)
    const k = keyOf(r.kind, r.id)
    const src = (out ?? (d as unknown as Dict))[r.kind]
    const arr = Array.isArray(src) ? (src as unknown[]) : []
    const at = arr.findIndex((x) => isItem(x) && idOf(x) === r.id)
    const same = r.deleted ? at < 0 : at >= 0 && stable(arr[at]) === stable(r.data)
    let data = r.data
    let merged = false
    if (!same && (meta.dirty[k] || meta.bad?.[k])) {
      const local = meta.clock[k] ?? meta.dead[k] ?? 0
      if (srv[k] !== undefined && t <= srv[k]) continue // the server still has what this edit was made on: send the edit
      if (r.kind === 'evals' && !r.deleted && at >= 0) {
        data = mergeEval(r.data as Dict, arr[at] as Dict, local > t)
        merged = stable(data) !== stable(r.data)
      } else if (t < local) continue // ours is newer: send it
    }
    if (r.deleted) delete srv[k]
    else srv[k] = t
    delete meta.bad?.[k]
    if (merged) meta.dirty[k] = true
    else delete meta.dirty[k]
    if (r.deleted) { meta.dead[k] = t; delete meta.clock[k] }
    else if (isItem(r.data)) { meta.clock[k] = merged ? Math.max(t, meta.clock[k] ?? 0) + 1 : t; delete meta.dead[k] }
    if (same || (!r.deleted && !isItem(r.data))) continue
    if (!out) out = { ...(d as unknown as Dict) }
    if (r.deleted) out[r.kind] = arr.filter((_, i) => i !== at)
    else out[r.kind] = at >= 0 ? arr.map((x, i) => (i === at ? data : x)) : [...arr, data]
  }
  return out ? ({ ...out, updatedAt: Date.now() } as unknown as AppData) : null
}

/** Rows to upload for every changed key. */
export function rowsToPush(d: AppData, meta: Meta): Row[] {
  const rows: Row[] = []
  const cache = new Map<string, Map<string, Item>>()
  for (const k of Object.keys(meta.dirty)) {
    const [kind, id] = splitKey(k)
    if (meta.dead[k] !== undefined) { rows.push({ kind, id, data: null, deleted: true, updated_at: meta.dead[k], base: meta.srv?.[k] ?? 0 }); continue }
    if (!cache.has(kind)) cache.set(kind, itemsOf(d, kind))
    const item = cache.get(kind)!.get(id)
    if (item === undefined || meta.clock[k] === undefined) { delete meta.dirty[k]; continue }
    rows.push({ kind, id, data: item, deleted: false, updated_at: meta.clock[k], base: meta.srv?.[k] ?? 0 })
  }
  return rows
}

/** After a successful upload (`at` = server time of it): clear the keys that were not edited again meanwhile. */
export function markPushed(meta: Meta, rows: Row[], at?: number) {
  for (const r of rows) {
    const k = keyOf(r.kind, r.id)
    if (at && !r.deleted) (meta.srv ??= {})[k] = at // an edit made during the upload builds on this version
    if (r.deleted) delete meta.srv?.[k]
    const now = r.deleted ? meta.dead[k] : meta.clock[k]
    if (now === r.updated_at) delete meta.dirty[k]
  }
}

/** Rows the server refused: no longer waiting to be sent, but not saved either. */
export function markRefused(meta: Meta, sent: Row[], refused: { kind: string; id: string }[]) {
  const keys = new Set(refused.map((r) => keyOf(r.kind, r.id)))
  for (const r of sent) {
    const k = keyOf(r.kind, r.id)
    if (!keys.has(k) || meta.clock[k] !== r.updated_at) continue // edited again meanwhile: that edit is sent next
    ;(meta.bad ??= {})[k] = true
    delete meta.dirty[k]
  }
}

/* ---------- several tabs of one browser ---------- */

/** What one tab changed, item by item, for the other tabs. `item` is missing when the item is gone. */
export interface PatchEntry { k: string; item?: unknown; clock?: number; dead?: number; dirty?: true; srv?: number; bad?: true }

export function diffState(d0: AppData, m0: Meta, d1: AppData, m1: Meta): PatchEntry[] {
  const keys = new Set<string>()
  const changed = (a: Record<string, unknown> = {}, b: Record<string, unknown> = {}) => {
    if (a === b) return
    for (const k in b) if (a[k] !== b[k]) keys.add(k)
    for (const k in a) if (!(k in b)) keys.add(k)
  }
  changed(m0.clock, m1.clock); changed(m0.dead, m1.dead); changed(m0.dirty, m1.dirty); changed(m0.srv, m1.srv); changed(m0.bad, m1.bad)
  const items = new Map<string, Map<string, Item>>()
  for (const kind of new Set([...collections(d0), ...collections(d1)])) {
    const a = itemsOf(d0, kind), b = itemsOf(d1, kind)
    items.set(kind, b)
    for (const [id, x] of b) if (a.get(id) !== x) keys.add(keyOf(kind, id))
    for (const id of a.keys()) if (!b.has(id)) keys.add(keyOf(kind, id))
  }
  return [...keys].map((k) => {
    const [kind, id] = splitKey(k)
    return { k, item: items.get(kind)?.get(id), clock: m1.clock[k], dead: m1.dead[k], dirty: m1.dirty[k], srv: m1.srv?.[k], bad: m1.bad?.[k] }
  })
}

/** Take over another tab's changes. An edit made here later than the other tab knew stays. */
export function applyPatch(d: AppData, meta: Meta, patch: PatchEntry[]): AppData | null {
  let out: Dict | null = null
  const put = (m: Record<string, unknown>, k: string, v: unknown) => { if (v === undefined) delete m[k]; else m[k] = v }
  for (const p of patch) {
    const mine = meta.clock[p.k] ?? meta.dead[p.k]
    if (meta.dirty[p.k] && mine !== undefined && mine > (p.clock ?? p.dead ?? 0)) continue
    put(meta.clock, p.k, p.clock); put(meta.dead, p.k, p.dead); put(meta.dirty, p.k, p.dirty)
    put((meta.srv ??= {}), p.k, p.srv); put((meta.bad ??= {}), p.k, p.bad)
    const [kind, id] = splitKey(p.k)
    const src = (out ?? (d as unknown as Dict))[kind]
    const arr = Array.isArray(src) ? (src as unknown[]) : []
    const at = arr.findIndex((x) => isItem(x) && idOf(x) === id)
    if (at < 0 ? p.item === undefined : p.item !== undefined && stable(arr[at]) === stable(p.item)) continue
    if (!out) out = { ...(d as unknown as Dict) }
    out[kind] = p.item === undefined ? arr.filter((_, i) => i !== at) : at < 0 ? [...arr, p.item] : arr.map((x, i) => (i === at ? p.item : x))
  }
  return out ? ({ ...out, updatedAt: Date.now() } as unknown as AppData) : null
}

export const refusedCount = (meta: Meta) => Object.keys(meta.bad ?? {}).length
export const pendingCount = (meta: Meta) => Object.keys(meta.dirty).length
