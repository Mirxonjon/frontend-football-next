import { useSyncExternalStore } from 'react'
import type { AppData, Lang } from './types'
import { emptyData } from './sample'
import { kvGet, kvSet } from './kv'

const DATA_KEY = 'pf-data-v1'
const PREFS_KEY = 'pf-prefs-v1'

function read<T>(key: string): T | null {
  try { const s = localStorage.getItem(key); return s ? (JSON.parse(s) as T) : null } catch { return null }
}
function write(key: string, v: unknown) {
  try { localStorage.setItem(key, JSON.stringify(v)) } catch { /* storage unavailable */ }
}

/* ---------- synced data (kept in IndexedDB, see kv.ts) ---------- */
let data: AppData = kvGet<AppData>(DATA_KEY) ?? emptyData()
const listeners = new Set<() => void>()
let onLocalChange: ((prev: AppData, next: AppData) => void) | null = null

const notify = () => listeners.forEach((l) => l())
const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l) }

export const getData = () => data

/** Decides whether local edits are allowed now (sync.ts: only with a Coach Hub account). */
let canWrite: () => boolean = () => true
export const setWriteGuard = (fn: () => boolean) => { canWrite = fn }
/** Decides whether this edit is allowed (premium/access.ts: the team section needs Premium). */
let mayEdit: (prev: AppData, next: AppData) => boolean = () => true
export const setEditGuard = (fn: (prev: AppData, next: AppData) => boolean) => { mayEdit = fn }

/** Apply a local edit: stamps updatedAt, saves, and asks sync to push. Refused (no-op, returns false) when a guard says no. */
export function update(fn: (d: AppData) => AppData): boolean {
  if (!canWrite()) return false
  const prev = data
  const next = { ...fn(data), updatedAt: Date.now() }
  if (!mayEdit(prev, next)) return false
  data = next
  kvSet(DATA_KEY, data)
  notify()
  onLocalChange?.(prev, data)
  return true
}

/** Replace with data that came from the server (no push back). */
export function replaceFromRemote(d: AppData) {
  data = d
  kvSet(DATA_KEY, data)
  notify()
}

export function setLocalChangeHandler(fn: (prev: AppData, next: AppData) => void) { onLocalChange = fn }

/** Forget this device's copy (after signing out; the account keeps everything). */
export const clearLocal = () => replaceFromRemote(emptyData())

export const useData = () => useSyncExternalStore(subscribe, getData)

/* ---------- per-device preferences ---------- */
export type Tab = 'home' | 'plan' | 'drills' | 'team' | 'cal' | 'know' | 'me'
export interface Prefs { lang: Lang; tab: Tab; selected: string | null; theme?: 'light' | 'dark'; teamGroup?: string; teamView?: 'att' | 'log' | 'dev' | 'games' | 'fees'; match?: string | null; seasonStart?: 1 | 9; meView?: 'anim' | 'mine' | 'fav' | 'sess' | 'team'; cab?: boolean }
let prefs: Prefs = { lang: 'uz', tab: 'home', selected: null, ...(read<Prefs>(PREFS_KEY) ?? {}) }
const prefListeners = new Set<() => void>()
export const getPrefs = () => prefs
/** True once the coach (or an earlier visit) saved preferences on this device. */
export const prefsSaved = () => read<Prefs>(PREFS_KEY) !== null
export function setPrefs(p: Partial<Prefs>) {
  prefs = { ...prefs, ...p }
  write(PREFS_KEY, prefs)
  prefListeners.forEach((l) => l())
}
export const usePrefs = () =>
  useSyncExternalStore((l) => { prefListeners.add(l); return () => prefListeners.delete(l) }, () => prefs)

/** One-shot request from the home screen, read once by the page it opens (e.g. open the ready-plan list). */
type Intent = 'templates' | 'builder' | 'board' | 'account'
let intent: Intent | null = null
export const setIntent = (i: Intent | null) => { intent = i }
/** Take the request if it is the one this page handles (another page's request stays for it). */
export const takeIntent = (k: Intent) => { if (intent !== k) return false; intent = null; return true }
