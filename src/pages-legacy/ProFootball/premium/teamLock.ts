/*
 * The team section (players, attendance, assessments, matches, fees, own tests) is Premium. Without it the
 * coach still sees everything, but nothing there can be changed. The server holds the same rule
 * (murabbiy-sync.service.ts); this one keeps a refused edit from being made at all.
 */
import type { AppData, Session } from '../types'

const KINDS = ['players', 'evals', 'matches', 'ledger', 'ownTests'] as const
const marks = (s: Session) => JSON.stringify([Object.entries(s.att ?? {}).sort(), Object.entries(s.attWhy ?? {}).sort()])
const NONE = JSON.stringify([[], []])

/** Does this edit change the Premium part? A plan (session) is free, the attendance inside it is not. */
export function touchesTeam(prev: AppData, next: AppData): boolean {
  if (KINDS.some((k) => prev[k] !== next[k] && JSON.stringify(prev[k] ?? []) !== JSON.stringify(next[k] ?? []))) return true
  if (prev.sessions === next.sessions) return false
  const after = new Map(next.sessions.map((s) => [s.id, s]))
  for (const s of prev.sessions) {
    const n = after.get(s.id)
    after.delete(s.id)
    if (n === s) continue
    const had = marks(s)
    // deleting or moving a session with marks would lose them
    if (!n ? had !== NONE : marks(n) !== had || (had !== NONE && (n.date !== s.date || n.group !== s.group))) return true
  }
  return [...after.values()].some((s) => marks(s) !== NONE)
}

/** What to say about the free days: offer them, warn in the last 3 days (0 = ends today), or say they are over. */
export function trialNews(a: { signedIn: boolean; checked: boolean; premium: boolean; trial: boolean; trialUsed: boolean; until: string | null }, now = new Date()): 'offer' | 'over' | number | null {
  if (!a.signedIn || !a.checked) return null
  if (!a.premium) return a.trialUsed ? 'over' : 'offer'
  if (!a.trial || !a.until) return null
  const day = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())
  const left = Math.round((day(new Date(a.until)) - day(now)) / 864e5)
  return left <= 3 ? Math.max(left, 0) : null
}
