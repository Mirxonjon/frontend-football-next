import type { AttWhy, Session } from './types'

/** came | late | absent without a reason | ill | injured | excused; null = not marked for this player */
export type AttStatus = 'yes' | 'late' | 'no' | 'ill' | 'inj' | 'exc'

export const isMarked = (s: Session) => Object.keys(s.att).length > 0

export function attStatus(s: Session, pid: string): AttStatus | null {
  if (!(pid in s.att)) return null
  const why = s.attWhy?.[pid]
  if (s.att[pid]) return why === 'late' ? 'late' : 'yes'
  return why && why !== 'late' ? why : 'no'
}

/** New attendance maps for one player's status. */
export function setStatus(s: Session, pid: string, st: AttStatus): Session {
  const att = { ...s.att, [pid]: st === 'yes' || st === 'late' }
  const attWhy: Record<string, AttWhy> = { ...(s.attWhy ?? {}) }
  if (st === 'yes' || st === 'no') delete attWhy[pid]
  else attWhy[pid] = st
  const { attDel, ...rest } = s
  const del = (attDel ?? []).filter((x) => x !== pid)
  return { ...rest, att, attWhy, ...(del.length ? { attDel: del } : {}) }
}

export interface AttStats { total: number; came: number; late: number; excused: number; missed: number; pct: number }

/** Attendance of a player over the sessions where the player was marked. Excused absences still count as missed sessions. */
export function attStats(sessions: Session[], pid: string, from?: string, to?: string): AttStats {
  const r: AttStats = { total: 0, came: 0, late: 0, excused: 0, missed: 0, pct: 0 }
  for (const s of sessions) {
    if (from && s.date < from) continue
    if (to && s.date > to) continue
    const st = attStatus(s, pid)
    if (!st) continue
    r.total++
    if (st === 'yes' || st === 'late') { r.came++; if (st === 'late') r.late++ }
    else if (st === 'no') r.missed++
    else r.excused++
  }
  r.pct = r.total ? Math.round((r.came / r.total) * 100) : 0
  return r
}

/** Remove a player's mark from a session. */
export function clearStatus(s: Session, pid: string): Session {
  const att = { ...s.att }; delete att[pid]
  const attWhy = { ...(s.attWhy ?? {}) }; delete attWhy[pid]
  return { ...s, att, attWhy, attDel: [...new Set([...(s.attDel ?? []), pid])] }
}

/** A session made only to mark attendance: no drills and the standard name. It is not a plan to run. */
export const attOnly = (s: Session, names: string[]) => !s.phases.warm.length && !s.phases.main.length && !s.phases.cool.length && names.includes(s.goal)
