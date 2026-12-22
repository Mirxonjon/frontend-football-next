/*
 * Match day: the rules behind a match record (who is on the pitch, minutes, score, season totals).
 * A match is one item of AppData.matches, so it is kept on the phone first and synced like a session.
 * The clock is a wall-clock start time, so it keeps counting when the phone sleeps or the page reloads.
 */
import type { Match, MatchEvent, Player, Session } from './types'
import { attStatus } from './attendance'

/** team shapes by number of players a side (keeper not counted in the shape) */
export const FORMATIONS: [number, string[]][] = [[11, ['4-4-2', '4-3-3', '4-2-3-1', '3-5-2', '3-4-3', '5-3-2']], [10, ['4-3-2', '4-4-1', '3-4-2', '3-3-3']], [9, ['3-3-2', '3-2-3', '2-4-2']], [8, ['3-3-1', '2-3-2', '3-2-2', '2-4-1']], [7, ['2-3-1', '3-2-1', '2-1-2-1']]]
export const shapesOf = (size: number) => FORMATIONS.find(([n]) => n === size)?.[1] ?? FORMATIONS[0][1]

type Format = Pick<Match, 'size' | 'periods' | 'len'>
/** What a new match starts with: the group's last match, else the usual format for its age, not bigger than the group. The coach can pick any. */
export function firstFormat(group: string, matches: Match[], kids: number): Format {
  const last = matches.filter((m) => m.group === group).sort((a, b) => b.date.localeCompare(a.date))[0]
  if (last) return { size: last.size, periods: last.periods, len: last.len }
  const f = formatFor(group)
  return kids ? { ...f, size: Math.max(7, Math.min(f.size, kids)) as Match['size'] } : f
}

/** Another number a side: the keeper stays, the others take the nearest place of the new shape; who does not fit goes to the bench. */
export function resize(m: Match, size: Match['size']): Match {
  if (size === m.size) return m
  const formation = shapesOf(size)[0]
  const to = places(formation), from = places(m.formation)
  const lineup = Array<string | null>(size).fill(null)
  lineup[0] = m.lineup[0] ?? null
  const pairs = m.lineup.flatMap((id, i) => (id && i && from[i] ? to.flatMap(([x, y], j) => (j ? [{ id, j, d: Math.hypot(x - from[i][0], y - from[i][1]) }] : [])) : []))
  for (const { id, j } of pairs.sort((a, b) => a.d - b.d)) if (!lineup[j] && !lineup.includes(id)) lineup[j] = id
  return { ...m, size, formation, lineup }
}

/** Usual format for the group's age (U12 → 9 a side, 2 × 30). */
export function formatFor(group: string): Format {
  const age = Number(/^U\s?(\d+)/i.exec(group)?.[1] ?? 99)
  if (age <= 8) return { size: 7, periods: 2, len: 20 }
  if (age <= 10) return { size: 7, periods: 2, len: 25 }
  if (age <= 12) return { size: 9, periods: 2, len: 30 }
  return { size: 11, periods: 2, len: age <= 14 ? 35 : age <= 16 ? 40 : 45 }
}

/** Where each place of a shape stands on the 200 × 110 drawing, attacking to the right; place 0 is the keeper. */
export function places(shape: string): [number, number][] {
  const lines = shape.split('-').map(Number)
  const out: [number, number][] = [[13, 55]]
  lines.forEach((n, k) => {
    const x = lines.length === 1 ? 80 : 42 + (k * 82) / (lines.length - 1)
    const gap = n > 1 ? Math.min(30, 86 / (n - 1)) : 0
    for (let i = 0; i < n; i++) out.push([x, 55 + (i - (n - 1) / 2) * gap])
  })
  return out
}

/** Fill the shape with players by position; the ones left over take the places still empty. */
export function autoLineup(shape: string, players: Player[]): (string | null)[] {
  const lines = shape.split('-').map(Number)
  const roles: Player['pos'][] = ['GK', ...lines.flatMap((n, k) => Array<Player['pos']>(n).fill(k === 0 ? 'DF' : k === lines.length - 1 ? 'FW' : 'MF'))]
  const left = [...players]
  const take = (ok: (p: Player) => boolean) => { const i = left.findIndex(ok); return i < 0 ? null : left.splice(i, 1)[0].id }
  const first = roles.map((r) => take((p) => p.pos === r))
  const second = first.map((id, i) => id ?? take((p) => p.pos2 === roles[i]))
  return second.map((id, i) => id ?? take((p) => i === 0 || p.pos !== 'GK'))
}

/** The player was marked ill or injured at the group's last session before the match. */
export function unfit(sessions: Session[], pid: string, date: string): 'ill' | 'inj' | null {
  const last = sessions.filter((s) => s.date <= date && pid in s.att).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))[0]
  const st = last ? attStatus(last, pid) : null
  return st === 'ill' || st === 'inj' ? st : null
}

export const totalMin = (m: Match) => m.periods * m.len
export const clockSec = (m: Match, now: number) => (m.clock ? m.clock.sec + (m.clock.at ? Math.max(0, Math.floor((now - m.clock.at) / 1000)) : 0) : 0)
/** The minute being played (1 = the first one); time over the period's length still counts as its last minute. */
export function minuteNow(m: Match, now: number): number {
  if (!m.clock) return 0
  const s = clockSec(m, now)
  return m.clock.p * m.len + (s === 0 ? 0 : Math.min(m.len, Math.floor(s / 60) + 1))
}
/** Minutes the match lasted, or has lasted so far. */
export const endMin = (m: Match, now = Date.now()) => m.end ?? (m.done ? totalMin(m) : minuteNow(m, now))

const ordered = (m: Match) => [...m.events].sort((a, b) => a.m - b.m)

/** Plays the substitutions and red cards through: who stands where at the end, and each player's minutes. */
export function playThrough(m: Match, end = endMin(m)): { slots: (string | null)[]; mins: Record<string, number> } {
  const slots = [...m.lineup]
  const since = new Map<string, number>()
  const mins: Record<string, number> = {}
  for (const id of slots) if (id) { since.set(id, 0); mins[id] = 0 }
  const off = (id: string, at: number) => { mins[id] += at - since.get(id)!; since.delete(id) }
  for (const e of ordered(m)) {
    const at = Math.min(e.m, end)
    if (e.t === 'red' && e.p && since.has(e.p)) { slots[slots.indexOf(e.p)] = null; off(e.p, at) }
    if (e.t !== 'sub' || !e.p || since.has(e.p)) continue
    const i = slots.indexOf(e.a ?? null) // without a player going off, someone fills an empty place
    if (i < 0) continue
    if (e.a) off(e.a, at)
    slots[i] = e.p
    since.set(e.p, at)
    mins[e.p] ??= 0
  }
  for (const id of [...since.keys()]) off(id, end)
  return { slots, mins: { ...mins, ...m.mins } }
}

const count = (m: Match, t: MatchEvent['t'], ok: (e: MatchEvent) => boolean = () => true) => m.events.filter((e) => e.t === t && ok(e)).length
/** Goals recorded one by one, or the score typed in after the match, whichever is higher. */
export const scoreOf = (m: Match): [us: number, them: number] => [Math.max(m.us ?? 0, count(m, 'goal')), Math.max(m.them ?? 0, count(m, 'against'))]

export interface MatchStats { games: number; min: number; goals: number; assists: number; yellow: number; red: number; mark: number | null }

/** A player's totals over finished matches (pass only the season's). */
export function playerStats(list: Match[], pid: string): MatchStats {
  const r: MatchStats = { games: 0, min: 0, goals: 0, assists: 0, yellow: 0, red: 0, mark: null }
  const marks: number[] = []
  for (const m of list) {
    if (!m.done) continue
    const min = playThrough(m).mins[pid]
    if (min === undefined) continue
    r.games++
    r.min += min
    r.goals += count(m, 'goal', (e) => e.p === pid)
    r.assists += count(m, 'goal', (e) => e.a === pid)
    r.yellow += count(m, 'yellow', (e) => e.p === pid)
    r.red += count(m, 'red', (e) => e.p === pid)
    if (m.marks?.[pid]) marks.push(m.marks[pid])
  }
  if (marks.length) r.mark = marks.reduce((a, b) => a + b, 0) / marks.length
  return r
}

/** Players with less than half of the group's average minutes, once there are two matches to compare. */
export function playedLittle(list: Match[], pids: string[]): Set<string> {
  if (list.filter((m) => m.done).length < 2 || !pids.length) return new Set()
  const mins = pids.map((id) => playerStats(list, id).min)
  const avg = mins.reduce((a, b) => a + b, 0) / mins.length
  return new Set(pids.filter((_, i) => mins[i] < avg / 2))
}

export const byDate = (a: Match, b: Match) => (a.date + (a.time ?? '')).localeCompare(b.date + (b.time ?? ''))
