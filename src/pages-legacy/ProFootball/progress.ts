/*
 * A player's progress by season: which seasons have data, first vs last result inside a season,
 * one value per season for the year-by-year table. A season starts in January (calendar year)
 * or in September (school year), as the coach chooses.
 */
import type { Eval, Player, Session, Text } from './types'
import { MARK_AREAS, TESTS, areaAvg, testSeries, type MarkArea } from './devtests'

export type SeasonStart = 1 | 9
const pad = (n: number) => String(n).padStart(2, '0')

/** The season a date belongs to, named by the year it starts in. */
export function seasonOf(date: string, start: SeasonStart): number {
  const y = Number(date.slice(0, 4)), m = Number(date.slice(5, 7))
  return m >= start ? y : y - 1
}

export function seasonRange(y: number, start: SeasonStart): [from: string, to: string] {
  if (start === 1) return [`${y}-01-01`, `${y}-12-31`]
  return [`${y}-${pad(start)}-01`, `${y + 1}-${pad(start - 1)}-31`]
}

export const seasonLabel = (y: number, start: SeasonStart) => (start === 1 ? String(y) : `${y}/${String(y + 1).slice(2)}`)

/** Seasons with any data for this player, newest first; the current season is always there. */
export function seasonsOf(p: Player, list: Eval[], sessions: Session[], start: SeasonStart, today: string, matchDays: string[] = []): number[] {
  const s = new Set<number>([seasonOf(today, start)])
  for (const e of list) s.add(seasonOf(e.date, start))
  for (const x of sessions) if (p.id in x.att) s.add(seasonOf(x.date, start))
  for (const d of matchDays) s.add(seasonOf(d, start))
  return [...s].sort((a, b) => b - a)
}

export const inRange = (d: string, [from, to]: [string, string]) => d >= from && d <= to

/** First and last result of a test inside a period. */
export function firstLast(list: Eval[], test: string, r: [string, string]) {
  const s = testSeries(list, test).filter((x) => inRange(x.date, r))
  return s.length ? { first: s[0], last: s[s.length - 1], n: s.length } : null
}

/** Last result of a test in each season (for the year-by-year table). */
export function perSeason(list: Eval[], test: string, start: SeasonStart): Map<number, { date: string; v: number }> {
  const m = new Map<number, { date: string; v: number }>()
  for (const x of testSeries(list, test)) m.set(seasonOf(x.date, start), x) // oldest first, so the last one wins
  return m
}

/** First and last assessment with marks inside a period. */
export function marksFirstLast(list: Eval[], r: [string, string]) {
  const m = list.filter((e) => inRange(e.date, r) && e.marks && Object.keys(e.marks).length)
  return m.length ? { first: m[0], last: m[m.length - 1], n: m.length } : null
}

/** Average of all four areas (null if nothing marked). */
export function overall(e: Eval | undefined): number | null {
  const v = MARK_AREAS.map((a) => areaAvg(e, a.id as MarkArea)).filter((x): x is number => x != null)
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null
}

/** Change as a percentage, signed so that + is always "better". */
export function betterPct(first: number, last: number, better: 'low' | 'high' | null): number | null {
  if (!first || better == null) return null
  const d = ((last - first) / Math.abs(first)) * 100
  return better === 'low' ? -d : d
}

/** Month starts of a season (12 dates YYYY-MM). */
export function seasonMonths(y: number, start: SeasonStart): string[] {
  return Array.from({ length: 12 }, (_, i) => { const m = start - 1 + i; return `${y + Math.floor(m / 12)}-${pad((m % 12) + 1)}` })
}

export interface DevSummary { state: 'none' | 'once' | 'up' | 'same' | 'down'; strong: Text[]; weak: Text[] }

/**
 * The plain answer for the coach: is the child growing, what is strong and what needs work.
 * Growing = more of the areas and tests got better than worse, last result against the one before it.
 * Small wobbles (under a quarter of a mark, under 1 % of a test) count as no change.
 */
export function devSummary(list: Eval[], all = TESTS): DevSummary {
  const marked = list.filter((e) => e.marks && Object.keys(e.marks).length)
  const last = marked[marked.length - 1], prev = marked[marked.length - 2]
  const signs: number[] = []
  for (const a of MARK_AREAS) {
    const c = areaAvg(last, a.id), p = areaAvg(prev, a.id)
    if (c != null && p != null) signs.push(Math.abs(c - p) < 0.25 ? 0 : Math.sign(c - p))
  }
  let tested = false
  for (const x of all) {
    if (!x.better) continue
    const s = testSeries(list, x.id)
    if (s.length) tested = true
    if (s.length < 2) continue
    const p = s[s.length - 2].v, c = s[s.length - 1].v
    const pc = betterPct(p, c, x.better) ?? (x.better === 'low' ? p - c : c - p) * 100 // from zero there is no percentage: any change counts
    signs.push(Math.abs(pc) < 1 ? 0 : Math.sign(pc))
  }
  const sum = signs.reduce((a, b) => a + b, 0)
  const state = !marked.length && !tested ? 'none' : !signs.length ? 'once' : sum > 0 ? 'up' : sum < 0 ? 'down' : 'same'

  const areas = MARK_AREAS.map((a) => ({ a, v: areaAvg(last, a.id) })).filter((x): x is typeof x & { v: number } => x.v != null)
  const hi = Math.max(...areas.map((x) => x.v)), lo = Math.min(...areas.map((x) => x.v))
  if (!areas.length || hi === lo) return { state, strong: [], weak: [] }
  return {
    state,
    strong: areas.filter((x) => x.v === hi).map((x) => x.a.name),
    // inside a weak area name the weakest skill, when the skills were marked and differ
    weak: areas.filter((x) => x.v === lo).flatMap(({ a, v }) => {
      const items = a.items.map((i) => ({ n: i.name, v: last.marks![a.id + '.' + i.id] })).filter((i) => i.v != null)
      const min = Math.min(...items.map((i) => i.v))
      return items.length && min < v ? items.filter((i) => i.v === min).map((i) => i.n) : [a.name]
    }),
  }
}
