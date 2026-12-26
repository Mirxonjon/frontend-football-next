/**
 * Book-accurate drill scenes.
 *
 * A scene is a few key moments ("steps"). Each player has a position per
 * step (optionally with waypoints for a curved run). Each ball has an owner
 * (player id), a point, or 0 (not on the pitch) per step.
 *
 * The static diagram is derived from the same data, so the picture and the
 * animation always agree:
 *   run without the ball  → solid arrow
 *   run with the ball     → wavy arrow
 *   pass or shot          → dashed arrow
 * (the line key used in the EPYSA and FIFA books).
 */
export type Pt = [number, number]
/** A position, or waypoints ending at the position (curved run). */
export type Step = Pt | Pt[]
export type Team = 'r' | 'w' | 'b' | 'y' | 'k' | 'c' | 'g' | 'o'
/**
 * owner id, a point, a shot ([x, y, 1]: the book's dotted shot line),
 * a lofted ball ([x, y, 2]: curved line) or 0 (no ball)
 */
export type BallStep = string | Pt | Shot | 0
export type Shot = [number, number, 1 | 2]

export interface Player {
  id: string
  t: Team
  p: Step[]
  /** label inside the circle (A, B, 1…) */
  l?: string
  /** the player's name under the circle (a player of the coach's own team) */
  n?: string
  /** this player keeps their own ball the whole time */
  ball?: boolean
  /** draw no arrows for this player in the static diagram (e.g. followers) */
  quiet?: boolean
  /** static diagram: draw this player's moves only before this step (later moves are animation only) */
  drawTo?: number
}

/** pitch markings the board can show: whole pitch, either half, a penalty box close-up, the centre zone, a small-sided grid */
/** 'right'/'left' = half pitch as drawn in the books; 'half'/'halfL' = the board's half pitch in true FIFA proportions, 'halfT' = the same lying across with the goal at the top */
export type PitchKind = 'full' | 'right' | 'left' | 'half' | 'halfL' | 'halfT' | 'box' | 'mid' | 'grid' | 'futsal' | 'mini7' | 'mini8'
/** Look of the ground: striped grass (default), plain grass or a white board with dark lines. */
export type PitchBg = 'stripe' | 'plain' | 'white'
export type Item =
  | ['area', number, number, number, number, CornerCones?]
  | ['cone', number, number, ConeColor?]
  | ['cones', ConeColor, number[]]
  | ['goal', number, number, Dir, number?]
  | ['mini', number, number, Dir, number?]
  | ['line', number, number, number, number, boolean?]
  | ['zone', number, number, number, number, string?]
  | ['text', number, number, string]
  | ['circle', number, number, number]
  | ['pole', number, number]
  | ['hurdle', number, number, boolean?]
  /** training hurdle drawn with legs and a bar (tactics board) */
  | ['barrier', number, number]
  | ['ladder', number, number, number, number]
  | ['pitch', PitchKind]
  /** a ball lying on the pitch (ball pile, spare balls) */
  | ['ball', number, number]
  /** traffic light held by the coach (red/yellow/green light games) */
  | ['traffic', number, number]
  /** corner-style flag on a pole */
  | ['flag', number, number]
  /** coordination hoop */
  | ['hoop', number, number, ConeColor?]
  /** flat disc marker */
  | ['disc', number, number, ConeColor?]
  /** training mannequin */
  | ['dummy', number, number]
  /** training bib lying on the pitch */
  | ['bib', number, number, ConeColor?]
  /** small arch (mini hurdle) */
  | ['arc', number, number]
  /**
   * a line drawn by the coach on the tactics board (not animated). style = type + end + colour + width:
   * type s solid, d dashed, w wavy, c curved, e curved dashed; end a arrow, x cross, b stop bar, n none;
   * colour k black, w white, r red, b blue, y yellow; width 1–4 (e.g. 'dak2')
   */
  | ['mark', number, number, number, number, string]
export type Dir = 'l' | 'r' | 'u' | 'd'
export type ConeColor = 'o' | 'y' | 'r' | 'b' | 'w'
/** cones on the corners (c) or corners + middles (m) of an area */
export type CornerCones = '' | 'c' | 'm' | `c${ConeColor}` | `m${ConeColor}`

export interface BookScene {
  steps: number
  field: Item[]
  players: Player[]
  balls?: BallStep[][]
  /** seconds per step (default 1.15) */
  speed?: number
  /** size of the player markers, 1 = normal (the coach can set 0.6–1.6 on the board) */
  ps?: number
  /** size of each field item, same order as field (1 = normal); set on the board */
  fs?: number[]
  /** size of the moving balls (1 = normal) */
  bs?: number
  /** look of the ground (default striped grass) */
  bg?: PitchBg
  /**
   * Line key of the source book. epysa (default): run = red solid, pass = white dashed.
   * fifa: run = dashed, pass = solid (as in the FIFA manuals).
   */
  key?: 'epysa' | 'fifa'
  /**
   * Steps drawn in the book. When a scene is extended (see extend), the steps after
   * these continue the drill in the animation only; the drawing stays as in the book.
   */
  book?: number
  /**
   * Coach's words for a step (0 = first movement), shown before the generated text, e.g. a signal
   * that stops everyone: [uz, ru].
   */
  notes?: Record<number, [string, string]>
  /** steps whose note is the whole text (the generated lines would misread the move, e.g. players leaving their balls) */
  noteOnly?: number[]
}

/**
 * Continuation of a drill after the moment drawn in the book (next passes, rotation,
 * the next pair starting), so the animation shows more of the drill in action.
 * n: extra steps; p: extra positions per player id (others stay where they are);
 * b: extra entries per ball track (a track past the existing ones is a new ball).
 */
export interface More { n: number; p: Record<string, Step[]>; b?: BallStep[][] }

export function extend(sc: BookScene, m: More): BookScene {
  const n0 = sc.steps, n = n0 + m.n
  const players = sc.players.map((p) => (m.p[p.id] ? { ...p, p: [...steps({ ...sc, steps: n0 }, p), ...m.p[p.id]] } : p))
  const old = sc.balls ?? []
  // the continuation plays with its own ball(s): a book ball it does not mention stays where the book left it,
  // on the ground, instead of going off with its last owner (two balls at one player's feet read as nonsense)
  const ownBalls = (m.b ?? []).some((t) => t.length)
  const balls = [...old, ...(m.b ?? []).slice(old.length).map(() => [] as BallStep[])].map((t, i) => {
    let base = i < old.length ? pad(t, n0) : (Array(n0).fill(0) as BallStep[])
    const last = base[n0 - 1]
    if (i < old.length && ownBalls && !m.b?.[i]?.length && typeof last === 'string' && m.p[last]) {
      const pl = sc.players.find((p) => p.id === last)
      if (pl) base = [...base, end(pad(pl.p, n0)[n0 - 1])]
    }
    return m.b?.[i]?.length ? [...base, ...m.b[i]] : base
  })
  return { ...sc, steps: n, book: sc.book ?? n0, players, balls }
}
export const bookSteps = (sc: BookScene) => sc.book ?? sc.steps

// ---------- helpers ----------

const pad = <T,>(a: T[], n: number): T[] => [...a, ...Array(Math.max(0, n - a.length)).fill(a[a.length - 1])]
export const end = (s: Step): Pt => (Array.isArray(s[0]) ? (s as Pt[])[(s as Pt[]).length - 1] : (s as Pt))
const via = (s: Step): Pt[] => (Array.isArray(s[0]) ? (s as Pt[]).slice(0, -1) : [])
const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1])

const held = new WeakMap<Step[], Step[]>()
/**
 * A player's entry for every step. A player nobody moved stands where the last run ended: a run with
 * waypoints is not played again, neither by the padding nor by a copy of it in the next entries
 * (the board used to save such copies, so old drawings still hold them).
 */
export function steps(sc: BookScene, p: Player): Step[] {
  let own = held.get(p.p)
  if (!own) held.set(p.p, own = p.p.map((s, i) => (i > 0 && via(s).length && JSON.stringify(s) === JSON.stringify(p.p[i - 1]) ? end(s) : s)))
  return own.length >= sc.steps || !own.length ? own : [...own, ...Array(sc.steps - own.length).fill(end(own[own.length - 1]))]
}
export function posAt(sc: BookScene, p: Player, k: number): Pt { return end(steps(sc, p)[Math.min(k, sc.steps - 1)]) }

/** All ball tracks, including the "own ball" shorthand. */
export function tracks(sc: BookScene): BallStep[][] {
  const own = sc.players.filter((p) => p.ball).map((p) => [p.id])
  return [...(sc.balls ?? []), ...own].map((t) => pad(t, sc.steps))
}

/** Route of player p from step k to k+1 (start, waypoints, end). */
export function route(sc: BookScene, p: Player, k: number): Pt[] {
  const st = steps(sc, p)
  const a = end(st[k]), s = st[Math.min(k + 1, sc.steps - 1)]
  return [a, ...via(s), end(s)]
}

/** Smooth a polyline (Catmull–Rom) into many points. */
export function smooth(pts: Pt[], per = 10): Pt[] {
  if (pts.length < 3) {
    const [a, b] = [pts[0], pts[pts.length - 1]]
    const n = Math.max(2, Math.ceil(dist(a, b) / 2))
    return Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n] as Pt)
  }
  const out: Pt[] = []
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]
    const n = Math.max(per, Math.ceil(dist(p1, p2) / 2))
    for (let j = 0; j < n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])])
    }
  }
  out.push(pts[pts.length - 1])
  return out
}

/** Point at fraction f (0…1) of the length of a dense polyline. */
export function along(pts: Pt[], f: number): Pt {
  if (pts.length === 1 || f <= 0) return pts[0]
  const seg = pts.slice(1).map((p, i) => dist(pts[i], p))
  const total = seg.reduce((a, b) => a + b, 0)
  if (total === 0 || f >= 1) return pts[pts.length - 1]
  let d = f * total
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]) { const g = seg[i] ? d / seg[i] : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * g, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * g] }
    d -= seg[i]
  }
  return pts[pts.length - 1]
}

export const isShot = (b: BallStep) => Array.isArray(b) && b.length === 3 && b[2] === 1
export const isLob = (b: BallStep) => Array.isArray(b) && b.length === 3 && b[2] === 2
/** The point lies in a goal of the drawing: on its line between the posts, or in the net. */
export const inGoal = (sc: BookScene, [x, y]: Pt) => sc.field.some((it, i) => {
  if (it[0] !== 'goal' && it[0] !== 'mini') return false
  const flat = it[3] === 'u' || it[3] === 'd'
  const along = Math.abs(flat ? x - it[1] : y - it[2]), across = Math.abs(flat ? y - it[2] : x - it[1])
  return along <= ((it[4] ?? (it[0] === 'goal' ? 22 : 9)) * (sc.fs?.[i] ?? 1)) / 2 + 1.5 && across <= 4
})
/** Control point of a lofted ball's arc (bulges to the left of the flight). */
export const arcCtl = (a: Pt, b: Pt): Pt => { const dx = b[0] - a[0], dy = b[1] - a[1]; return [(a[0] + b[0]) / 2 + dy * 0.3, (a[1] + b[1]) / 2 - dx * 0.3] }
const owner = (sc: BookScene, id: string) => sc.players.find((p) => p.id === id)

/** Direction the player faces during step k (for placing the ball at the feet). */
function facing(sc: BookScene, p: Player, k: number): Pt {
  for (const kk of [k, k - 1, k + 1, k - 2]) {
    if (kk < 0 || kk >= sc.steps - 1) continue
    const r = route(sc, p, kk)
    const a = r[0], b = r[1] ?? r[0]
    const d = dist(a, b)
    if (d > 1) return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
  }
  return [0.6, 0.8]
}
const feet = (at: Pt, dir: Pt): Pt => [at[0] + dir[0] * 4.6, at[1] + dir[1] * 4.6]

/** Ball position at the start of step k on track tr. */
export function ballAt(sc: BookScene, tr: BallStep[], k: number): Pt | null {
  const b = tr[Math.min(k, sc.steps - 1)]
  if (b === 0) return null
  if (typeof b !== 'string') return [b[0], b[1]]
  const p = owner(sc, b)
  return p ? feet(posAt(sc, p, k), facing(sc, p, k)) : null
}

// ---------- the static diagram ----------

export interface Mark { kind: 'run' | 'drib' | 'pass' | 'shot' | 'lob'; pts: Pt[] }

/** Arrows for the static diagram: every move of every step (or only steps from…to-1). */
export function marks(sc: BookScene, from = 0, to = sc.steps - 1): Mark[] {
  const out: Mark[] = []
  const trs = tracks(sc)
  for (const p of sc.players) {
    if (p.quiet) continue
    let cur: Mark | null = null
    for (let k = from; k < to; k++) {
      if (p.drawTo !== undefined && k >= p.drawTo) { cur = null; continue }
      const r = route(sc, p, k)
      const moved = dist(r[0], r[r.length - 1]) > 1.5 || r.length > 2
      if (!moved) { cur = null; continue }
      const drib = trs.some((t) => t[k] === p.id && t[k + 1] === p.id)
      const kind = drib ? 'drib' : 'run'
      if (cur && cur.kind === kind) cur.pts.push(...r.slice(1))
      else { cur = { kind, pts: [...r] }; out.push(cur) }
    }
  }
  for (const t of trs) {
    for (let k = from; k < to; k++) {
      if (t[k] === t[k + 1] && typeof t[k] === 'string') continue
      const a = ballAt(sc, t, k), b = ballAt(sc, t, k + 1)
      if (a && b && dist(a, b) > 4) out.push({ kind: isShot(t[k + 1]) ? 'shot' : isLob(t[k + 1]) ? 'lob' : 'pass', pts: [a, b] })
    }
  }
  return out
}

const shown = new WeakMap<BookScene, BookScene>()
/** A coach's drawing without the steps at its end where nothing moves (added on the board and left empty). */
export function played(sc: BookScene): BookScene {
  let out = shown.get(sc)
  if (!out) {
    let n = sc.steps
    while (n > 2 && !sc.notes?.[n - 2] && !marks(sc, n - 2, n - 1).length) n--
    shown.set(sc, out = n === sc.steps ? sc : { ...sc, steps: n })
  }
  return out
}

/**
 * Players drawn on top of each other read as one: push any two closer than gap apart
 * (each moves half the way, along the line between them), so every player stays visible.
 */
/** Centre-to-centre distance that keeps two player markers (r = 4.4) from touching, at size 1. */
export const GAP = 9.6
export function spread(list: { p: Player; at: Pt }[], gap: number) {
  for (let pass = 0; pass < 4; pass++) {
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j]
      const dx = b.at[0] - a.at[0], dy = b.at[1] - a.at[1], dd = Math.hypot(dx, dy)
      if (dd >= gap) continue
      const [ux, uy] = dd > 0.01 ? [dx / dd, dy / dd] : [1, 0]
      const push = (gap - dd) / 2
      a.at = [a.at[0] - ux * push, a.at[1] - uy * push]
      b.at = [b.at[0] + ux * push, b.at[1] + uy * push]
    }
  }
  // players standing on the picture's edge (a touchline queue, a coach) stay fully in view
  for (const x of list) x.at = [x.at[0], Math.max(4.6, Math.min(105.4, x.at[1]))]
}

// ---------- the animation ----------

const ease = (f: number) => (f < 0.5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2)
const clamp = (f: number) => Math.max(0, Math.min(1, f))
/** Cubic Hermite from 0 to 1 with start and end slopes m0, m1 (0 = at rest, 1 = steady speed). */
const hermite = (x: number, m0: number, m1: number) => {
  const x2 = x * x, x3 = x2 * x
  return (x3 - 2 * x2 + x) * m0 + (3 * x2 - 2 * x3) + (x3 - x2) * m1
}

/**
 * Catmull–Rom through pts; before/after are the neighbouring points of the previous and next
 * run, so a player who keeps running bends into the next run instead of turning on the spot.
 */
function smoothG(pts: Pt[], before?: Pt, after?: Pt): Pt[] {
  const arr = [...(before ? [before] : []), ...pts, ...(after ? [after] : [])]
  const from = before ? 1 : 0, to = from + pts.length - 1
  const out: Pt[] = []
  for (let i = from; i < to; i++) {
    const p0 = arr[Math.max(0, i - 1)], p1 = arr[i], p2 = arr[i + 1], p3 = arr[Math.min(arr.length - 1, i + 2)]
    const n = Math.max(10, Math.ceil(dist(p1, p2) / 2))
    for (let j = 0; j < n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])])
    }
  }
  out.push(pts[pts.length - 1])
  return out
}
const pathLen = (pts: Pt[]) => { let l = 0; for (let i = 1; i < pts.length; i++) l += dist(pts[i - 1], pts[i]); return l }

/** One player's run in one step: the path, its length and the start/end slopes of the speed curve. */
interface Leg { pts: Pt[]; len: number; m0: number; m1: number }
const LEGS = new WeakMap<BookScene, Map<string, Leg[][]>>()

/**
 * Runs of every player, step by step. Without flow each run starts and ends at rest (the arrows view
 * pauses between steps). With flow (seconds per step) a player who runs on in the next step keeps
 * his speed across the step boundary and his path bends smoothly into the next run.
 */
function legs(sc: BookScene, flow?: number[]): Leg[][] {
  let byKey = LEGS.get(sc)
  if (!byKey) { byKey = new Map(); LEGS.set(sc, byKey) }
  const key = flow ? flow.map((x) => x.toFixed(3)).join(',') : ''
  const hit = byKey.get(key)
  if (hit) return hit
  const n = sc.steps - 1
  const res = sc.players.map((p) => {
    const rs = Array.from({ length: n }, (_, k) => route(sc, p, k))
    const moving = rs.map((r) => dist(r[0], r[r.length - 1]) > 1.5 || r.length > 2)
    const out: Leg[] = rs.map((r, k) => {
      const before = flow && k > 0 && moving[k - 1] && moving[k] ? rs[k - 1][rs[k - 1].length - 2] : undefined
      const after = flow && k < n - 1 && moving[k + 1] && moving[k] ? rs[k + 1][1] : undefined
      const pts = flow ? smoothG(r, before, after) : smooth(r)
      return { pts, len: pathLen(pts), m0: 0, m1: 0 }
    })
    if (flow) {
      for (let k = 1; k < n; k++) {
        const a = out[k - 1], b = out[k]
        if (!moving[k - 1] || !moving[k] || a.len < 1.5 || b.len < 1.5) continue
        // carry the slower of the two speeds through the boundary, less on a sharp turn
        const ta = a.pts.slice(-2), tb = b.pts.slice(0, 2)
        const da = dist(ta[0], ta[1]) || 1, db = dist(tb[0], tb[1]) || 1
        const cos = ((ta[1][0] - ta[0][0]) * (tb[1][0] - tb[0][0]) + (ta[1][1] - ta[0][1]) * (tb[1][1] - tb[0][1])) / (da * db)
        const v = Math.min(a.len / flow[k - 1], b.len / flow[k]) * Math.max(0, cos)
        a.m1 = Math.min(2, (v * flow[k - 1]) / a.len)
        b.m0 = Math.min(2, (v * flow[k]) / b.len)
      }
    }
    return out
  })
  byKey.set(key, res)
  return res
}

/** Where player i is at fraction raw of step k (before players are spread apart). */
function legAt(sc: BookScene, L: Leg[][], i: number, k: number, raw: number, flow?: number[]): Pt {
  const p = sc.players[i]
  if (k >= sc.steps - 1) return posAt(sc, p, sc.steps - 1)
  const g = L[i][k]
  const u = flow ? clamp(hermite(raw, g.m0, g.m1)) : ease(raw)
  return along(g.pts, u)
}

/** Facing that turns smoothly from one step's direction to the next. */
function facingAt(sc: BookScene, p: Player, k: number, raw: number): Pt {
  const a = facing(sc, p, k)
  if (k >= sc.steps - 1) return a
  const b = facing(sc, p, k + 1), e = ease(raw)
  const x = a[0] + (b[0] - a[0]) * e, y = a[1] + (b[1] - a[1]) * e, d = Math.hypot(x, y)
  return d > 0.2 ? [x / d, y / d] : e < 0.5 ? a : b
}

export interface Frame {
  players: { p: Player; at: Pt }[]
  balls: Pt[]
  trails: [Pt, Pt, boolean][]
  /** the same balls for a 3D view: position on the ground and height (a lofted ball flies straight, up in the air) */
  balls3: { at: Pt; h: number }[]
}

/**
 * Positions of players and balls at time t (0 … steps-1).
 * flow: seconds each step lasts; given, players run on through step boundaries without stopping.
 */
export function frameAt(sc: BookScene, t: number, flow?: number[]): Frame {
  const k = Math.max(0, Math.min(Math.floor(t), sc.steps - 1))
  const raw = k >= sc.steps - 1 ? 0 : clamp(t - k)
  const L = legs(sc, flow)
  const trs0 = tracks(sc)
  const players = sc.players.map((p, i) => ({ p, at: legAt(sc, L, i, k, raw, flow) }))
  // players who stand still in this step stay alive: defenders edge toward the ball,
  // team-mates step sideways to open an angle (back on their mark by the end of the step)
  if (k < sc.steps - 1 && raw > 0 && raw < 1) {
    const ballNow = trs0.map((tr) => ballAt(sc, tr, k)).filter(Boolean) as Pt[]
    const holder = trs0.map((tr) => (typeof tr[k] === 'string' ? tr[k] : typeof tr[k + 1] === 'string' ? tr[k + 1] : '')).find(Boolean) as string | undefined
    const team = holder ? owner(sc, holder)?.t : undefined
    const bump = Math.sin(Math.PI * raw)
    for (const x of players) {
      const p = x.p
      if (p.t === 'c' || p.quiet || p.ball || !ballNow.length) continue
      const r = route(sc, p, k)
      if (dist(r[0], r[r.length - 1]) > 1.5 || r.length > 2) continue
      if (trs0.some((tr) => tr[k] === p.id || tr[k + 1] === p.id)) continue
      const b = ballNow.reduce((m, q) => (dist(q, x.at) < dist(m, x.at) ? q : m))
      const d = dist(b, x.at)
      if (d < 4 || d > 35) continue
      const u: Pt = [(b[0] - x.at[0]) / d, (b[1] - x.at[1]) / d]
      const side = (p.id.charCodeAt(p.id.length - 1) % 2 ? 1 : -1)
      const v: Pt = team && p.t === team ? [-u[1] * side * 0.9, u[0] * side * 0.9] : [u[0] * 1.3, u[1] * 1.3]
      x.at = [x.at[0] + v[0] * bump, x.at[1] + v[1] * bump]
    }
  }
  spread(players, GAP * (sc.ps ?? 1))
  const atOf = (id: string) => players.find((x) => x.p.id === id)?.at
  const balls: Pt[] = [], trails: [Pt, Pt, boolean][] = [], balls3: { at: Pt; h: number }[] = []
  for (const tr of tracks(sc)) {
    const b0 = tr[k], b1 = tr[Math.min(k + 1, sc.steps - 1)]
    if (typeof b0 === 'string' && b0 === b1) {
      const pl = owner(sc, b0), at = atOf(b0)
      if (pl && at) { const q = feet(at, facingAt(sc, pl, k, raw)); balls.push(q); balls3.push({ at: q, h: 0 }) }
      continue
    }
    let a = ballAt(sc, tr, k)
    const b = ballAt(sc, tr, k + 1)
    if (!a && !b) continue
    if (!a) { if (raw > 0.5) { balls.push(b!); balls3.push({ at: b!, h: 0 }) } continue }
    if (!b) { if (raw < 0.5) { balls.push(a); balls3.push({ at: a, h: 0 }) } continue }
    // the ball is played: it stays at the passer's feet until the kick, leaves a moment later and arrives before the step ends
    const R = 0.1
    if (typeof b0 === 'string') {
      const pl = owner(sc, b0), i = sc.players.findIndex((x) => x.id === b0)
      if (pl && i >= 0) {
        if (raw < R) { const at = atOf(b0)!; const q = feet(at, facingAt(sc, pl, k, raw)); balls.push(q); balls3.push({ at: q, h: 0 }); continue }
        a = feet(legAt(sc, L, i, k, R, flow), facingAt(sc, pl, k, R))
      }
    }
    const g = clamp((raw - R) / 0.75)
    // a struck ball slows down as it rolls; a shot keeps more of its pace
    const gg = isLob(b1) ? g : 1 - (1 - g) ** (isShot(b1) ? 1.25 : 1.7)
    let cur: Pt = [a[0] + (b[0] - a[0]) * gg, a[1] + (b[1] - a[1]) * gg]
    const flat = cur
    if (isLob(b1)) { const c = arcCtl(a, b), u = 1 - g; cur = [u * u * a[0] + 2 * u * g * c[0] + g * g * b[0], u * u * a[1] + 2 * u * g * c[1] + g * g * b[1]] }
    balls.push(cur)
    balls3.push({ at: flat, h: isLob(b1) ? 4 * g * (1 - g) * Math.min(16, dist(a, b) * 0.3) : 0 })
    if (g > 0 && g < 1 && dist(a, b) > 12 && !isLob(b1)) trails.push([a, cur, isShot(b1)])
  }
  return { players, balls, trails, balls3 }
}
