import type { Text } from './types'

/**
 * Season plans (year → months → weeks), taken only from the programmes in the uploaded books.
 *
 *  - adidas / RFS / DFB 10–14: block periodization. A block = 1 main task + 2 extra tasks,
 *    8–14 sessions; a year = 6–8 blocks; every block at least once a year, in any order;
 *    a block may be repeated, but not more than twice and not back to back. Book example
 *    (10–11 years): «1 сентября — 3 октября. Блок 1», sessions Mon/Wed/Fri, Saturday mini-tournaments.
 *  - adidas / RFS / DFB 15–17: 6 blocks (attack zones 1–3, defence zones 1–3, each with its
 *    transition). A block = 12 sessions or more; book example: one block = 3 weekly microcycles
 *    with at least 3 (best 4) themed sessions, 1 physical session, 1 game, at least 1 rest day.
 *  - «NOI» 12–17 (Moldova FA): year plans U11, U13, U15, U17: August → June by microcycles,
 *    a winter break after December and the July holidays; hours by month; 8-week cycle no. 1.
 *  - EPYSA U6–U12: the book's week-by-week season plans (already in Tayyor rejalar).
 *  - RFS 6–9: one stage per year of age (Ball, + Goal, + Opponent, + Partner).
 *  - FIFA «План тренировки»: the periods of the year (preparation, competition, transition).
 *
 * Kept as plain data with string ids, so the admin panel can show and edit it like other content.
 */

export type UnitKind = 'prep' | 'comp' | 'trans' | 'block' | 'week' | 'break'

export interface SeasonUnit {
  id: string
  kind: UnitKind
  title: Text
  /** what the week or block works on (technique / tactics), as in the book */
  focus?: Text
  /** default length in weeks */
  weeks: number
  /** ready plans (Tayyor rejalar) that are this exact week of the book */
  tpl?: string[]
}

/** NOI year plan: one month column (hours). */
export interface SeasonMonth {
  /** month index, 0 = January */
  m: number
  /** microcycles (weeks of the season) */
  mc: string
  tech: number
  tact: number
  spec: number
  theory: number
  total: number
}

export interface SeasonProgram {
  id: string
  source: string
  /** shown in the age picker */
  ages: string
  title: Text
  summary: Text
  /** sessions a week (from the book), if the book gives it */
  perWeek?: string
  minutes?: string
  /** month the book's year starts in (0 = January) */
  startMonth: number
  units: SeasonUnit[]
  /** block length the coach can choose (weeks), if the book allows a range */
  blockWeeks?: number[]
  /** the book allows going through the blocks a second time */
  canRepeat?: boolean
  months?: SeasonMonth[]
  /** totals for the year (hours), NOI */
  year?: { label: Text; v: number }[]
  /** the book's rules, shown under the plan */
  rules: Text[]
}

export const SEASON_AGES = ['5–6', '7–8', '9–10', '11–12', '13–14', '15–17', 'Pro']

/** The coach's own season plan (synced: AppData.seasons). */
export interface SeasonPlan {
  id: string
  program: string
  group: string
  /** YYYY-MM-DD, first day of the season */
  start: string
  blockWeeks?: number
  repeat?: boolean
}

export interface PlanWeek {
  /** Monday of the week (YYYY-MM-DD) */
  monday: string
  /** index of the week in the season, from 1 */
  n: number
  unit?: SeasonUnit
  /** week inside the unit, from 1 */
  k?: number
  /** second pass through the blocks */
  again?: boolean
  /** NOI: winter break or July holidays */
  rest?: Text
}

const pad2 = (n: number) => String(n).padStart(2, '0')
const isoDay = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
/** Monday of the week the date falls in (a Saturday or Sunday start moves to the next Monday). */
const mondayOf = (s: string) => { const d = new Date(s + 'T12:00:00'); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() + (wd >= 5 ? 7 - wd : -wd)); return d }
const plusDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }

const T = (uz: string, ru: string): Text => ({ uz, ru })
/* SEASON_PROGRAMS come from the API (content.seasons). */

/** The first day of the book's season on or after today (e.g. 1 September). */
export function defaultStart(p: SeasonProgram, today = new Date()): string {
  // the season that is running now, or the next one when it starts within a month
  let y = today.getFullYear()
  if (new Date(y, p.startMonth, 1).getTime() > today.getTime() + 31 * 864e5) y -= 1
  return `${y}-${pad2(p.startMonth + 1)}-01`
}

/** Weeks of a season plan, Monday by Monday. */
export function planWeeks(p: SeasonProgram, plan: SeasonPlan): PlanWeek[] {
  const out: PlanWeek[] = []
  let day = mondayOf(plan.start)
  const push = (w: Omit<PlanWeek, 'monday' | 'n'>) => { out.push({ monday: isoDay(day), n: out.length + 1, ...w }); day = plusDays(day, 7) }
  if (p.months) {
    // NOI: microcycles 1–20 from August, winter break until January, 21–45, then the July holidays
    const units = p.units
    const unit = (n: number) => units[n - 1]
    for (let n = 1; n <= 20; n++) push({ unit: unit(n), k: 1 })
    const jan = new Date(day.getFullYear() + (day.getMonth() >= 6 ? 1 : 0), 0, 1, 12)
    while (day < jan && out.length < 30) push({ rest: T("Qishki ta'til", 'Зимние каникулы') })
    for (let n = 21; n <= 45; n++) push({ unit: unit(n), k: 1 })
    const aug = new Date(day.getFullYear(), 7, 1, 12)
    while (day < aug && out.length < 60) push({ rest: T("Yozgi ta'til", 'Летние каникулы') })
    return out
  }
  const weeksOf = (u: SeasonUnit) => (u.kind === 'block' && plan.blockWeeks ? plan.blockWeeks : u.weeks)
  const pass = (again: boolean) => { for (const u of p.units) for (let k = 1; k <= weeksOf(u); k++) push({ unit: u, k, again }) }
  pass(false)
  if (plan.repeat && p.canRepeat) {
    // the second pass only fills the rest of the training year (the book: repeat when all blocks are done before the year ends)
    const first = out.length
    const yearEnd = plusDays(mondayOf(plan.start), 364)
    pass(true)
    let keep = out.length
    while (keep > first && new Date(out[keep - 1].monday + 'T12:00:00') >= yearEnd) keep--
    // a block cut short by the end of the year is dropped (a block is at least 8 sessions)
    const lastW = out[keep - 1]
    if (keep > first && lastW.unit && lastW.k !== weeksOf(lastW.unit)) while (keep > first && out[keep - 1].unit === lastW.unit) keep--
    out.length = keep
  }
  return out
}

/** NOI: microcycle number of a season week (weeks off are not counted). */
export function microcycle(weeks: PlanWeek[], w: PlanWeek): number {
  return weeks.slice(0, weeks.indexOf(w) + 1).filter((x) => !x.rest).length
}
