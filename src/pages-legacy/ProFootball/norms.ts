/*
 * Age reference values (norms) for the field tests in devtests.ts.
 * Only published, peer-reviewed tables are used, and each is shown with its source:
 *
 *  - nowak25: Nowak M. et al. Normative and limit values of speed, endurance and power tests results of
 *    young football players. Front. Physiol. 2025;15:1502694. doi:10.3389/fphys.2024.1502694 (CC BY).
 *    495 boys of a Polish football academy, 12–16 years; sprints from a high start, photocells, best of 2.
 *  - tomkinson18: Tomkinson G.R. et al. European normative values for physical fitness in children and
 *    adolescents aged 9–17 years (Eurofit, 2 779 165 results, 30 countries). Br J Sports Med 2018;52:1445.
 *    General population (all children, not only footballers), boys and girls.
 *  - FIFA part 8.1 (Cooper test) stays in devtests.ts (cooperGrade).
 *
 * Percentiles are performance percentiles: a higher percentile is always the better result
 * (for a sprint, a shorter time). P50 is the middle child of the sample.
 */
import type { Player, Text } from './types'

export type Sex = 'm' | 'f'
export interface NormSource { id: string; short: Text; full: string; url: string; who: Text }

export const NORM_SOURCES: Record<string, NormSource> = {
  nowak25: {
    id: 'nowak25',
    short: { uz: 'Nowak va hamk., 2025 (futbol akademiyasi)', ru: 'Nowak и соавт., 2025 (футбольная академия)' },
    full: 'Nowak M., Szymanek-Pilarczyk M., Stolarczyk A., Oleksy Ł., Muracki J., Wąsik J. Normative and limit values of speed, endurance and power tests results of young football players. Frontiers in Physiology, 2025; 15:1502694.',
    url: 'https://doi.org/10.3389/fphys.2024.1502694',
    who: { uz: "Polshadagi futbol akademiyasining 12–16 yoshli 495 nafar o'g'il bolasi", ru: '495 мальчиков 12–16 лет из футбольной академии (Польша)' },
  },
  tomkinson18: {
    id: 'tomkinson18',
    short: { uz: 'Eurofit, Tomkinson va hamk., 2018 (barcha bolalar)', ru: 'Eurofit, Tomkinson и соавт., 2018 (все дети)' },
    full: 'Tomkinson G.R., Carver K.D., Atkinson F. et al. European normative values for physical fitness in children and adolescents aged 9–17 years: results from 2 779 165 Eurofit performances representing 30 countries. British Journal of Sports Medicine, 2018; 52(22):1445.',
    url: 'https://doi.org/10.1136/bjsports-2017-098253',
    who: { uz: "Yevropaning 30 mamlakatidagi 9–17 yoshli oddiy maktab o'quvchilari (futbolchilar emas)", ru: 'Обычные школьники 9–17 лет из 30 стран Европы (не только футболисты)' },
  },
}

/** One age row: [percentile, value] pairs, from the weakest to the best result. */
type Row = [p: number, v: number][]
interface NormTable { test: string; sex: Sex; src: string; rows: Record<number, Row> }

const P_NOWAK = [10, 25, 50, 75, 90]
const nw = (v: number[]): Row => v.map((x, i) => [P_NOWAK[i], x])
const P_TOMK = [5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95]
const tk = (v: number[]): Row => v.map((x, i) => [P_TOMK[i], x])

export const NORMS: NormTable[] = [
  // Nowak 2025, Table 2b: 10 m sprint (s), P10..P90
  { test: 's10', sex: 'm', src: 'nowak25', rows: {
    12: nw([2.102, 2.059, 1.984, 1.928, 1.873]),
    13: nw([2.115, 2.009, 1.935, 1.869, 1.812]),
    14: nw([1.967, 1.900, 1.842, 1.788, 1.746]),
    15: nw([1.937, 1.864, 1.803, 1.764, 1.719]),
    16: nw([1.904, 1.844, 1.788, 1.729, 1.690]),
  } },
  // Nowak 2025, Table 2c: 30 m sprint (s)
  { test: 's30', sex: 'm', src: 'nowak25', rows: {
    12: nw([5.063, 4.974, 4.862, 4.683, 4.554]),
    13: nw([4.963, 4.809, 4.650, 4.484, 4.352]),
    14: nw([4.663, 4.500, 4.372, 4.282, 4.170]),
    15: nw([4.461, 4.348, 4.268, 4.172, 4.122]),
    16: nw([4.462, 4.315, 4.220, 4.123, 4.046]),
  } },
  // Tomkinson 2018, Table 4: standing broad jump (cm), boys, P5..P95
  { test: 'jump', sex: 'm', src: 'tomkinson18', rows: {
    9: tk([100.5, 107.9, 116.8, 123.2, 128.7, 133.8, 138.9, 144.3, 150.7, 159.5, 166.8]),
    10: tk([107.6, 115.3, 124.6, 131.3, 137.0, 142.4, 147.7, 153.4, 160.1, 169.3, 176.9]),
    11: tk([115.4, 123.5, 133.3, 140.3, 146.3, 151.9, 157.5, 163.5, 170.5, 180.2, 188.2]),
    12: tk([122.5, 131.0, 141.2, 148.5, 154.8, 160.7, 166.5, 172.8, 180.1, 190.3, 198.6]),
    13: tk([129.7, 138.5, 149.3, 157.0, 163.6, 169.7, 175.9, 182.5, 190.2, 200.9, 209.7]),
    14: tk([138.7, 148.1, 159.6, 167.8, 174.8, 181.4, 188.0, 195.0, 203.2, 214.6, 223.9]),
    15: tk([147.8, 157.8, 169.8, 178.5, 186.0, 192.9, 199.8, 207.2, 215.9, 227.9, 237.8]),
    16: tk([154.2, 164.5, 176.9, 185.9, 193.6, 200.8, 207.9, 215.6, 224.6, 237.0, 247.2]),
    17: tk([158.3, 168.9, 181.6, 190.7, 198.5, 205.8, 213.1, 221.0, 230.1, 242.7, 253.2]),
  } },
  // Tomkinson 2018, Table 4: standing broad jump (cm), girls
  { test: 'jump', sex: 'f', src: 'tomkinson18', rows: {
    9: tk([91.2, 98.4, 107.1, 113.4, 118.9, 123.9, 129.0, 134.5, 140.8, 149.7, 157.1]),
    10: tk([98.5, 105.9, 114.9, 121.4, 127.0, 132.3, 137.5, 143.2, 149.8, 159.0, 166.6]),
    11: tk([105.6, 113.3, 122.6, 129.4, 135.2, 140.6, 146.0, 151.9, 158.7, 168.2, 176.1]),
    12: tk([111.1, 119.0, 128.6, 135.6, 141.6, 147.1, 152.7, 158.7, 165.8, 175.6, 183.7]),
    13: tk([113.9, 121.9, 131.6, 138.7, 144.8, 150.4, 156.1, 162.2, 169.3, 179.3, 187.5]),
    14: tk([115.6, 123.7, 133.6, 140.7, 146.8, 152.5, 158.3, 164.4, 171.6, 181.7, 190.0]),
    15: tk([116.8, 124.9, 134.8, 142.0, 148.1, 153.9, 159.6, 165.8, 173.1, 183.1, 191.5]),
    16: tk([117.5, 125.6, 135.5, 142.7, 148.8, 154.6, 160.4, 166.6, 173.8, 183.9, 192.2]),
    17: tk([119.0, 127.2, 137.2, 144.4, 150.6, 156.4, 162.3, 168.5, 175.8, 186.0, 194.4]),
  } },
]

/** Academy P50 for the standing jump, shown as an extra hint next to the Eurofit verdict (Nowak 2025, Table 3). */
export const ACADEMY_JUMP_P50: Record<number, number> = { 12: 195, 13: 203, 14: 223, 15: 232, 16: 235 }

export const hasNorms = (test: string) => NORMS.some((n) => n.test === test)

/** Age in whole years on a given date (from the birth date, else the birth year, else the group). */
export function ageOn(p: Player, date: string): number | null {
  const [ty, tm, td] = date.split('-').map(Number)
  if (p.birth) {
    const [y, m, d] = p.birth.split('-').map(Number)
    let a = ty - y
    if (tm < m || (tm === m && td < d)) a--
    return a
  }
  if (p.born) return ageOn({ ...p, birth: `${p.born}-07-01` }, date) // year only: assume a mid-year birthday, so the age is off by at most ±6 months instead of up to a year too old
  return null
}

export interface NormRef { src: NormSource; row: Row; age: number; sex: Sex }

/** The reference row for this test, sex and age, if a source covers it. */
export function normFor(test: string, sex: Sex, age: number | null): NormRef | null {
  if (age == null) return null
  const n = NORMS.find((x) => x.test === test && x.sex === sex && x.rows[age])
  return n ? { src: NORM_SOURCES[n.src], row: n.rows[age], age, sex } : null
}

/** Value at a percentile (linear between the published points). */
export function valueAt(row: Row, p: number): number {
  if (p <= row[0][0]) return row[0][1]
  for (let i = 1; i < row.length; i++) {
    const [p1, v1] = row[i]
    if (p <= p1) { const [p0, v0] = row[i - 1]; return v0 + ((p - p0) / (p1 - p0)) * (v1 - v0) }
  }
  return row[row.length - 1][1]
}

/** Approximate percentile of a result; the ends are reported as "below the first" / "above the last" point. */
export function percentileOf(row: Row, v: number, lowerIsBetter: boolean): number {
  const better = (a: number, b: number) => (lowerIsBetter ? a < b : a > b)
  const first = row[0], last = row[row.length - 1]
  if (!better(v, first[1]) && v !== first[1]) return first[0] - 1
  if (better(v, last[1])) return last[0] + 1
  for (let i = 1; i < row.length; i++) {
    const [p0, v0] = row[i - 1], [p1, v1] = row[i]
    if (!better(v, v1)) { const k = v1 === v0 ? 0 : (v - v0) / (v1 - v0); return p0 + k * (p1 - p0) }
  }
  return last[0]
}

export type Zone = 0 | 1 | 2 | 3 | 4
export const ZONE_LABEL: Text[] = [
  { uz: "O'rtachadan ancha past", ru: 'Значительно ниже среднего' },
  { uz: "O'rtachadan past", ru: 'Ниже среднего' },
  { uz: "O'rtacha", ru: 'Средний уровень' },
  { uz: "O'rtachadan yuqori", ru: 'Выше среднего' },
  { uz: 'Yuqori', ru: 'Высокий уровень' },
]
/** <P10 | P10–25 | P25–75 | P75–90 | >P90 */
export const zoneOf = (pct: number): Zone => (pct < 10 ? 0 : pct < 25 ? 1 : pct <= 75 ? 2 : pct <= 90 ? 3 : 4)

/** The percentile in plain words: "better than 60 of 100 children of the same age". */
export function pctText(row: Row, pct: number, lang: 'uz' | 'ru'): string {
  const lo = row[0][0], hi = row[row.length - 1][0]
  if (pct < lo) return lang === 'ru' ? `у ${100 - lo} и более из 100 сверстников лучше` : `100 tengdoshidan kamida ${100 - lo} tasi yaxshiroq`
  if (pct > hi) return lang === 'ru' ? `лучше, чем у ${hi} и более из 100 сверстников` : `100 tengdoshidan kamida ${hi} tasidan yaxshi`
  return lang === 'ru' ? `лучше, чем у ${Math.round(pct)} из 100 сверстников` : `100 tengdoshidan ${Math.round(pct)} tasidan yaxshi`
}
