/*
 * Drills drawn in the Coach Hub admin's older animation editor keep their animation in that
 * editor's format ({ actors, field, ball, steps } on a 200×110 field). The app draws PF scenes, so
 * such an animation is converted here when the content is read; the stored data is not changed.
 */
import type { BallStep, BookScene, Item, Player, Pt, Team } from './book/scene'

type OldActor = { id?: string; kind?: 'player' | 'ball'; color?: string; num?: number; path?: Pt[] }
type OldField = { type?: string; x?: number; y?: number; x2?: number; y2?: number; text?: string }
export type OldAnimation = { actors?: OldActor[]; field?: OldField[]; ball?: (string | null)[]; steps?: number; speed?: number }

const TEAMS: [Team, [number, number, number]][] = [
  ['r', [220, 40, 40]], ['b', [40, 90, 220]], ['y', [235, 200, 30]], ['w', [245, 245, 245]],
  ['k', [20, 20, 20]], ['g', [31, 107, 74]], ['o', [240, 130, 30]],
]
/** The PF team colour closest to a #rrggbb colour (red when unknown). */
export function teamOf(color?: string): Team {
  const m = /^#?([0-9a-f]{6})$/i.exec(color ?? '')
  if (!m) return 'r'
  const n = parseInt(m[1], 16), c = [n >> 16, (n >> 8) & 255, n & 255]
  let best: Team = 'r', d = Infinity
  for (const [t, rgb] of TEAMS) {
    const e = rgb.reduce((s, v, i) => s + (v - c[i]) ** 2, 0)
    if (e < d) { d = e; best = t }
  }
  return best
}

const num = (v: unknown, dflt: number) => (typeof v === 'number' && Number.isFinite(v) ? v : dflt)
const at = (path: Pt[], k: number): Pt => path[Math.min(k, path.length - 1)]

function itemOf(f: OldField): Item | null {
  const x = num(f.x, 100), y = num(f.y, 55)
  switch (f.type) {
    case 'cone': return ['cone', x, y]
    case 'minigoal': return ['mini', x, y, x < 100 ? 'l' : 'r']
    case 'goal': return ['goal', x, y, x < 100 ? 'l' : 'r']
    case 'hurdle': return ['hurdle', x, y]
    case 'ladder': return ['ladder', x, y, num(f.x2, x + 20), num(f.y2, y)]
    case 'line': return ['line', x, y, num(f.x2, x + 20), num(f.y2, y)]
    case 'text': return f.text ? ['text', x, y, f.text.slice(0, 40)] : null
    default: return null
  }
}

/** A PF scene from the older admin format, or undefined when there is nothing to draw. */
export function sceneFromLegacy(a: OldAnimation | null | undefined): BookScene | undefined {
  if (!a || !Array.isArray(a.actors) || !a.actors.length) return undefined
  const valid = a.actors.filter((x) => Array.isArray(x.path) && x.path.length)
  const steps = Math.max(1, Math.min(60, num(a.steps, Math.max(1, ...valid.map((x) => x.path!.length)))))
  const players: Player[] = []
  const balls: BallStep[][] = []
  valid.forEach((x, i) => {
    const path = x.path as Pt[]
    if (x.kind === 'ball') { balls.push(Array.from({ length: steps }, (_, k) => at(path, k))); return }
    players.push({
      id: x.id || `p${i}`,
      t: teamOf(x.color),
      p: Array.from({ length: steps }, (_, k) => at(path, k)),
      ...(x.num != null ? { l: String(x.num) } : {}),
    })
  })
  // the older format could also say who has the ball at each step
  if (!balls.length && Array.isArray(a.ball) && a.ball.some(Boolean)) {
    balls.push(Array.from({ length: steps }, (_, k) => a.ball![Math.min(k, a.ball!.length - 1)] || 0))
  }
  if (!players.length && !balls.length) return undefined
  const field = (Array.isArray(a.field) ? a.field : []).map(itemOf).filter((x): x is Item => !!x)
  return { steps, players, field, ...(balls.length ? { balls } : {}) }
}
