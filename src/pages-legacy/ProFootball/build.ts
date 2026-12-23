/*
 * Session builder: picks drills from the library by fixed rules (age, goal, time, number of players, equipment).
 * No AI and no network: it works offline and never makes a drill up.
 */
import { ageRange } from './ages'
import type { Drill, Phase, Text } from './types'

export const GOALS: { id: string; name: Text; skills: string[] }[] = [
  { id: 'pass', name: { uz: 'Pas', ru: 'Передача' }, skills: ['pass'] },
  { id: 'touch', name: { uz: "To'pni qabul qilish", ru: 'Приём мяча' }, skills: ['touch'] },
  { id: 'drib', name: { uz: 'Dribling', ru: 'Дриблинг' }, skills: ['drib'] },
  { id: 'shoot', name: { uz: 'Zarba', ru: 'Удар' }, skills: ['shoot'] },
  { id: 'duel', name: { uz: 'Yakkama-yakka', ru: 'Единоборства' }, skills: ['duel'] },
  { id: 'air', name: { uz: "Oshirma va bosh bilan o'yin", ru: 'Навесы и игра головой' }, skills: ['cross', 'head'] },
  { id: 'defend', name: { uz: 'Himoya va pressing', ru: 'Оборона и прессинг' }, skills: ['defend', 'press'] },
  { id: 'trans', name: { uz: "Hujumga tez o'tish", ru: 'Быстрый переход' }, skills: ['trans'] },
  { id: 'team', name: { uz: "Jamoaviy o'yin", ru: 'Командная игра' }, skills: ['team', 'support', 'position'] },
  { id: 'speed', name: { uz: 'Tezlik va chaqqonlik', ru: 'Скорость и ловкость' }, skills: ['speed', 'agil', 'react', 'coord'] },
  { id: 'endur', name: { uz: 'Chidamlilik va kuch', ru: 'Выносливость и сила' }, skills: ['endur', 'power'] },
  { id: 'gk', name: { uz: 'Darvozabon', ru: 'Вратарь' }, skills: ['gk'] },
]
export const TIMES = [45, 60, 75, 90, 120]
/** Minutes kept at the end for stretching: the books' drill library has none for it. */
export const STRETCH = 5

export type Gear = 'cones' | 'bibs' | 'goals' | 'other'
export const GEAR: Gear[] = ['cones', 'bibs', 'goals', 'other']
export interface Ask { age: number; goal: string; time: number; kids: number; gear: Gear[] }

/** What a drill needs besides balls and space. */
export function gearOf(d: Pick<Drill, 'equip'>): Gear[] {
  const s = d.equip.uz.toLowerCase()
  const out: Gear[] = []
  if (/konus/.test(s)) out.push('cones')
  if (/nimcha/.test(s)) out.push('bibs')
  if (/darvoza(?!bon)/.test(s)) out.push('goals')
  if (/halqa|to'siq|maneken|bayroq|stoyka|tirgak|ustuncha|narvon/.test(s)) out.push('other')
  return out
}

/** Players a drill needs and suits: "8–12", "2+", "10 + 2 darv." (keepers are added). */
export function playersOf(s?: string): [number, number] {
  const n = (s ?? '').match(/\d+/g)?.map(Number) ?? []
  if (!n.length) return [1, 99]
  if (/\d\s*\+\s*\d/.test(s!)) { const all = n.reduce((a, b) => a + b, 0); return [all, all] }
  const gk = /\+\s*(darv|db)/i.test(s!) ? 1 : 0
  return [n[0] + gk, /^\s*\d+\s*\+\s*$/.test(s!) ? 99 : (n[1] ?? n[0]) + gk]
}

/** The same text for the reader: the books write the keeper as "darv." or "DB", Russian needs "вр.". */
export const playersText = (s: string, lang: 'uz' | 'ru') => s.replace(/darv\.|\bDB\b/g, lang === 'ru' ? 'вр.' : 'darv.')

/** the coach's own drills have no list of qualities: their drawing type tells the goal */
const BY_DIA: Record<string, string[]> = { pass: ['pass'], dribble: ['drib'], shoot: ['shoot'], duel: ['duel'], gk: ['gk'], sprint: ['speed'], rondo: ['pass'], overload: ['team'], smallgame: ['team'] }
const WARM = ['warmup', 'dribble', 'pass', 'rondo', 'sprint', 'duel']

export interface Library { drills: Drill[]; skills: (id: string) => readonly string[] | undefined; recent?: Set<string>; rnd?: () => number }

/** Drills that can stand in a phase of this session, best first. */
export function candidates(ask: Ask, phase: Phase, lib: Library): Drill[] {
  const want = GOALS.find((g) => g.id === ask.goal)?.skills ?? []
  const rnd = lib.rnd ?? Math.random
  const hits = (d: Drill) => (lib.skills(d.id) ?? BY_DIA[d.dia] ?? []).some((s) => want.includes(s))
  return lib.drills.filter((d) => {
    const [a, z] = ageRange(d.age)
    if (ask.age < a || ask.age > z || playersOf(d.players)[0] > ask.kids || gearOf(d).some((g) => !ask.gear.includes(g))) return false
    if (d.cat === 'gk' && ask.goal !== 'gk') return false
    if (phase === 'warm') return WARM.includes(d.dia) && d.min <= 15
    return phase === 'cool' ? d.dia === 'smallgame' : d.dia !== 'warmup' && hits(d)
  }).map((d) => {
    const [, max] = playersOf(d.players)
    return { d, s: (hits(d) ? 3 : 0) + (ask.kids <= max ? 3 : ask.kids <= 2 * max ? 1 : 0) + (d.custom ? 0.5 : 0) - (lib.recent?.has(d.id) ? 3 : 0) + rnd() * 2 }
  }).sort((x, y) => y.s - x.s).map((x) => x.d)
}

/** from single skills to the game */
const step = (d: Drill) => (d.dia === 'smallgame' ? 2 : d.cat === 'tact' ? 1 : 0)

export type Built = Record<Phase, Drill[]>
/** About a fifth of the time for the warm-up, a fifth for the closing game, the rest for the goal. */
export function buildSession(ask: Ask, lib: Library): Built {
  const used = new Set<string>()
  const fill = (phase: Phase, target: number, max: number): Drill[] => {
    const out: Drill[] = []
    let left = target
    for (const d of candidates(ask, phase, lib)) {
      if (out.length >= max || left < 5) break
      if (used.has(d.id) || d.min > left + 4) continue
      out.push(d); used.add(d.id); left -= d.min
    }
    return out
  }
  const part = Math.round(ask.time * 0.2)
  // the goal's drills are chosen first, so the warm-up and the game do not take them
  let main = fill('main', ask.time - STRETCH - 2 * part, 5)
  main = [...main].sort((a, b) => step(a) - step(b))
  const cool = fill('cool', part, 1)
  return { warm: fill('warm', part, 2), main, cool }
}

/** Another drill for one place, not shown there yet; null when the library has no more. */
export function swapDrill(ask: Ask, plan: Built, phase: Phase, i: number, seen: Set<string>, lib: Library): Drill | null {
  const now = plan[phase][i]
  const inPlan = new Set(Object.values(plan).flat().map((d) => d.id))
  const free = candidates(ask, phase, lib).filter((d) => !inPlan.has(d.id) && !seen.has(d.id))
  return free.find((d) => Math.abs(d.min - now.min) <= 5) ?? free[0] ?? null
}
