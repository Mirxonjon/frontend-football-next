import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { Ic } from './Icon'
import { ballAt, inGoal, marks, played, posAt, steps, type BallStep, type BookScene, type ConeColor, type Item, type PitchBg, type PitchKind, type Pt, type Step, type Team } from '../book/scene'
import { Frame, MarkPaths, SCALABLE, TEAM, WHITE_INK, ballDot, fieldItem, inkForWhite, item, playerDot, soccerBall, viewOf } from './BookPitch'
import { BookPlayer } from './AnimatedPitch'
import { useT } from '../hooks'
import { useBackClose } from '../back'
import { hasPremium, useAccess } from '../premium/access'
import { PaywallModal } from '../premium/Locked'
import type { Key } from '../i18n'
import { useData } from '../store'
import { FORMATIONS } from '../match'

/**
 * Tactics board: the coach places players, balls and equipment, then adds steps.
 * In each step players are dragged to where they run and the ball is passed, so the
 * board builds the same kind of scene the book drills use (drawing + step animation).
 */

/** move, pass, shot, lob, del, line, add:<team> or add:<kit key> */
type Tool = string
/** the bottom bar's panels */
type Pop = null | 'players' | 'kit' | 'text' | 'field' | 'menu' | 'tools' | 'teamL' | 'teamR'
/** panels that open above the bottom bar (the others float on the pitch) */
const DOCK_POPS = new Set<Pop>(['players', 'kit', 'text', 'field'])
/** colours a side's team can take */
const SIDE_TEAMS: [Team, Key][] = [['b', 'bBlue'], ['r', 'bRed'], ['y', 'bYellow'], ['w', 'bWhite'], ['o', 'bOrange'], ['g', 'bGrey']]
type Hit = { kind: 'p'; id: string } | { kind: 'b'; i: number } | { kind: 'i'; i: number }

/** the smallest shirt number (1, 2, …) no player of `team` wears yet */
export const freeNumber = (players: { t: Team; l?: string }[], team: Team) => {
  const used = new Set(players.filter((p) => p.t === team).map((p) => p.l))
  let n = 1
  while (used.has(String(n))) n++
  return String(n)
}

const FIELDS: [PitchKind | 'free', Key][] = [['full', 'bFull'], ['half', 'bHalf'], ['halfL', 'bHalfL'], ['halfT', 'bHalfT'], ['box', 'bBox'], ['mid', 'bMid'], ['futsal', 'bFutsal'], ['mini7', 'bMini7'], ['mini8', 'bMini8'], ['grid', 'bGrid'], ['free', 'bFree']]
const GROUNDS: [PitchBg, Key][] = [['stripe', 'bBgStripe'], ['plain', 'bBgPlain'], ['white', 'bBgWhite']]
/** pitches with a goal at both ends, and the width of those goals */
const BOTH_GOALS: Partial<Record<PitchKind, number>> = { full: 12, futsal: 15, mini7: 14, mini8: 12 }
const QUICK_KIT = ['coneo', 'discy', 'mini', 'goal', 'barrier', 'dummy', 'pole']
const PLAYER_TOOLS: [Team, Key][] = [['r', 'bRed'], ['b', 'bBlue'], ['y', 'bYellow'], ['w', 'bWhite'], ['o', 'bOrange'], ['g', 'bGrey'], ['k', 'bKeeper'], ['c', 'bCoach']]
type Kit = { key: string; label: Key; col?: Key; make: (x: number, y: number) => Item; box?: number }
const COLS: [ConeColor, Key][] = [['y', 'cYellow'], ['r', 'cRed'], ['b', 'cBlue']]
const CONE_COLS: [ConeColor, Key][] = [['o', 'cOrange'], ...COLS]
/** equipment on the board; each one is drawn with the same shapes as the book diagrams */
const KIT: Kit[] = [
  ...CONE_COLS.map(([c, col]): Kit => ({ key: 'cone' + c, label: 'bCone', col, make: (x, y) => ['cone', x, y, c], box: 9 })),
  ...COLS.map(([c, col]): Kit => ({ key: 'disc' + c, label: 'bDisc', col, make: (x, y) => ['disc', x, y, c], box: 8 })),
  { key: 'dummy', label: 'bDummy', make: (x, y) => ['dummy', x, y], box: 16 },
  { key: 'pole', label: 'bPole', make: (x, y) => ['pole', x, y], box: 13 },
  { key: 'barrier', label: 'bBarrier', make: (x, y) => ['barrier', x, y], box: 12 },
  { key: 'hurdle', label: 'bHurdle', make: (x, y) => ['hurdle', x, y], box: 11 },
  { key: 'arc', label: 'bArc', make: (x, y) => ['arc', x, y], box: 10 },
  { key: 'ladder', label: 'bLadder', make: (x, y) => ['ladder', x - 8, y, x + 8, y], box: 22 },
  ...COLS.filter(([c]) => c !== 'r').map(([c, col]): Kit => ({ key: 'hoop' + c, label: 'bHoop', col, make: (x, y) => ['hoop', x, y, c], box: 10 })),
  ...COLS.map(([c, col]): Kit => ({ key: 'bib' + c, label: 'bBib', col, make: (x, y) => ['bib', x, y, c], box: 9 })),
  { key: 'mini', label: 'bMini', make: (x, y) => ['mini', x, y, goalDir(x)], box: 13 },
  { key: 'goal', label: 'bGoal', make: (x, y) => ['goal', x, y, goalDir(x)], box: 26 },
  { key: 'flag', label: 'bFlag', make: (x, y) => ['flag', x, y], box: 13 },
]
const MOVABLE = new Set(['cone', 'disc', 'dummy', 'bib', 'arc', 'ladder', 'mark', 'mini', 'goal', 'pole', 'hurdle', 'barrier', 'flag', 'ball', 'hoop', 'text'])
const TWO_POINT = new Set(['ladder', 'mark'])
/** line styles of the line tool (see the 'mark' item) */
const L_TYPES: [string, Key][] = [['s', 'lSolid'], ['d', 'lDashed'], ['w', 'lWavy'], ['c', 'lCurved'], ['e', 'lCurvedDashed']]
const L_ENDS: [string, Key][] = [['a', 'lArrow'], ['x', 'lCross'], ['b', 'lBar'], ['n', 'lNone']]
const L_COLS: [string, Key, string][] = [['w', 'cWhite', '#fff'], ['k', 'cBlack', '#0E1C15'], ['r', 'cRed', '#FF4A3D'], ['b', 'cBlue', '#3D7FE6'], ['y', 'cYellow', '#F6D83A']]

export const blankScene = (): BookScene => ({ steps: 1, ps: 0.75, bs: 0.75, field: [['pitch', 'full'], ['goal', 4, 55, 'r', 12], ['goal', 196, 55, 'l', 12]], fs: [1, 0.75, 0.75], players: [], balls: [] })

const padTo = <T,>(a: T[], n: number): T[] => (a.length >= n ? a : [...a, ...Array(n - a.length).fill(a[a.length - 1])])
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const clampPt = (p: Pt, v: [number, number] = [0, 200]): Pt => [Math.round(Math.max(v[0] + 3, Math.min(v[0] + v[1] - 3, p[0])) * 2) / 2, Math.round(Math.max(3, Math.min(107, p[1])) * 2) / 2]

/** Set entry s of a track; the entries after it that repeated the old value follow (the thing stood still). */
function setAt<T>(arr: T[], s: number, v: T, fill: T): T[] {
  const a = arr.length ? padTo(arr, s + 1) : [...Array(s).fill(fill), v]
  const old = a[s]
  const out = [...a]
  out[s] = v
  for (let j = s + 1; j < out.length && same(out[j], old); j++) out[j] = v
  return out
}

/** Put a player at a point in step s; in the steps after it the player stood still, so they follow. */
const movePlayer = (sc: BookScene, id: string, s: number, at: Pt): BookScene => ({
  ...sc, players: sc.players.map((p) => {
    if (p.id !== id) return p
    const a = steps(sc, p).slice(), old = posAt(sc, p, s)
    a[s] = at
    for (let j = s + 1; j < a.length && !Array.isArray(a[j][0]) && same(a[j], old); j++) a[j] = at
    return { ...p, p: a }
  }),
})
/** Douglas–Peucker: the few corners of a hand-drawn path. */
function corners(pts: Pt[], tol: number): Pt[] {
  if (pts.length < 3) return pts
  const a = pts[0], b = pts[pts.length - 1], L = dist(a, b) || 1
  let at = 0, best = -1
  for (let i = 1; i < pts.length - 1; i++) {
    const d = Math.abs((b[0] - a[0]) * (a[1] - pts[i][1]) - (a[0] - pts[i][0]) * (b[1] - a[1])) / L
    if (d > best) { best = d; at = i }
  }
  return best < tol ? [a, b] : [...corners(pts.slice(0, at + 1), tol).slice(0, -1), ...corners(pts.slice(at), tol)]
}
/**
 * The run of step s follows the finger: the drag's path, cut down to a few corners, becomes the
 * waypoints the animation bends through (a straight drag stays a plain point).
 */
function routeFromTrail(sc: BookScene, id: string, s: number, trail: Pt[]): BookScene {
  const p = sc.players.find((x) => x.id === id)
  if (!p || s < 1 || trail.length < 3) return sc
  const c = corners([posAt(sc, p, s - 1), ...trail], 2.5)
  const via = c.slice(1, -1)
  if (!via.length) return sc
  const keep = via.length > 5 ? Array.from({ length: 5 }, (_, i) => via[Math.round(((i + 1) * (via.length + 1)) / 6) - 1]) : via
  const all = steps(sc, p).slice()
  all[s] = [...keep, trail[trail.length - 1]]
  return { ...sc, players: sc.players.map((x) => (x.id === id ? { ...x, p: all } : x)) }
}
const setBall = (sc: BookScene, i: number, s: number, v: BallStep): BookScene => ({
  ...sc, balls: (sc.balls ?? []).map((t, j) => (j === i ? setAt<BallStep>(t, s, v, 0) : t)),
})
const goalDir = (x: number) => (x < 100 ? 'r' : 'l') as 'r' | 'l'
/** Shift an item by (dx, dy); goals turn to face the middle of the pitch. */
function shiftItem(it: Item, dx: number, dy: number): Item {
  const c = [...it] as unknown as (string | number)[]
  c[1] = (c[1] as number) + dx; c[2] = (c[2] as number) + dy
  if (TWO_POINT.has(it[0])) { c[3] = (c[3] as number) + dx; c[4] = (c[4] as number) + dy }
  if ((it[0] === 'goal' || it[0] === 'mini') && c[3] !== 'u' && c[3] !== 'd') c[3] = goalDir(c[1] as number)
  return c as unknown as Item
}
/** Distance from a tap to an item (to the whole line for lines and ladders). */
function itemDist(it: Item, at: Pt): number {
  const a: Pt = [it[1] as number, it[2] as number]
  if (!TWO_POINT.has(it[0])) return dist(a, at)
  const b: Pt = [it[3] as number, it[4] as number]
  const vx = b[0] - a[0], vy = b[1] - a[1], l2 = vx * vx + vy * vy || 1
  const f = Math.max(0, Math.min(1, ((at[0] - a[0]) * vx + (at[1] - a[1]) * vy) / l2))
  return dist([a[0] + vx * f, a[1] + vy * f], at)
}
/** Sizes of the field items, one per item (missing = 1); stored only when some item is resized. */
const sizesOf = (sc: BookScene) => sc.field.map((_, i) => sc.fs?.[i] ?? 1)
const packSizes = (fs: number[]) => (fs.some((v) => v !== 1) ? fs : undefined)
/** The scene with its field (and the sizes that go with it) replaced. */
function withField(sc: BookScene, pairs: [Item, number][]): BookScene {
  const { fs: _old, ...rest } = sc
  const fs = packSizes(pairs.map((p) => p[1]))
  return { ...rest, field: pairs.map((p) => p[0]), ...(fs ? { fs } : {}) }
}
const fieldPairs = (sc: BookScene): [Item, number][] => sc.field.map((it, i) => [it, sc.fs?.[i] ?? 1])
const clampSize = (v: number) => Math.max(0.4, Math.min(2, Math.round(v * 10) / 10))

function removePlayer(sc: BookScene, id: string): BookScene {
  const p = sc.players.find((q) => q.id === id)!
  // a ball this player had stays where the player was
  const balls = (sc.balls ?? []).map((t) => t.map((b, k) => (b === id ? posAt(sc, p, k) : b)))
  return { ...sc, players: sc.players.filter((q) => q.id !== id), balls }
}
function nextId(sc: BookScene, t: Team) {
  let n = 1
  while (sc.players.some((p) => p.id === t + n)) n++
  return t + n
}

export function Board({ initial, name: name0 = '', page, unsaved, onSave, onClose }: { initial?: BookScene; name?: string; /** opened by its address, not over another screen */ page?: boolean; /** `initial` itself is not saved anywhere yet */ unsaved?: boolean; onSave: (scene: BookScene, name: string, /** started with «New»: a drawing of its own, not a change to `initial` */ fresh: boolean) => void; onClose: () => void }) {
  const { t, lang } = useT()
  const access = useAccess()
  /** video download (Premium): progress while recording, the file when ready */
  const [vid, setVid] = useState<null | { f: number; ac: AbortController } | { file: Blob; ext: string } | { err: true }>(null)
  const [wall, setWall] = useState(false)
  const fid = 'tb' + useId().replace(/:/g, '')
  const [sc, setSc] = useState<BookScene>(() => initial ?? blankScene())
  const [hist, setHist] = useState<BookScene[]>([])
  /** undone drawings, for redo; a new change clears them */
  const [fut, setFut] = useState<BookScene[]>([])
  const [s, setS] = useState(0)
  const [tool, setTool] = useState<Tool>('move')
  const [name, setName] = useState(name0)
  const [fresh, setFresh] = useState(false)
  /** something would be lost: the coach is asked before the board closes */
  const changed = !!unsaved || hist.length > 0 || name.trim() !== name0.trim()
  const [ask, setAsk] = useState(false)
  const leaving = useRef(false)
  const tryClose = () => { if (changed) { setAsk(true); return false } onClose() }
  const leave = () => { leaving.current = true; onClose() }
  useBackClose(tryClose, page)
  const onEscape = useRef(tryClose)
  onEscape.current = () => { if (ask) { setAsk(false); return } return tryClose() }
  useEffect(() => {
    if (!changed) return
    const stop = (e: BeforeUnloadEvent) => { if (!leaving.current) e.preventDefault() }
    window.addEventListener('beforeunload', stop)
    return () => window.removeEventListener('beforeunload', stop)
  }, [changed])
  const [preview, setPreview] = useState(false)
  const [all, setAll] = useState(false)
  const svgRef = useRef<SVGSVGElement>(null)
  const rot = useUpright()
  /** screen → pitch: through the drawing's own group, which carries the upright turn */
  const ctm = () => ((svgRef.current?.querySelector('g.rot') as SVGGElement | null) ?? svgRef.current)?.getScreenCTM() ?? null
  const drag = useRef<{ hit: Hit; moved: boolean; last: Pt; trail?: Pt[] } | null>(null)
  const [line, setLine] = useState({ type: 'd', end: 'a', col: 'w', w: 2 })
  const [draft, setDraft] = useState<[Pt, Pt] | null>(null)
  const [text, setText] = useState('')
  /** the field item last tapped or moved, whose size the size buttons change */
  const [selItem, setSelItem] = useState<number | null>(null)
  const [pop, setPop] = useState<Pop>(null)
  const [sides, setSides] = useState<Record<'L' | 'R', Team>>({ L: 'b', R: 'r' })
  /** a side can be one of the coach's own groups: its players then come with their numbers and names */
  const data = useData()
  const [roster, setRoster] = useState<Record<'L' | 'R', string | null>>({ L: null, R: null })
  const rosterOf = (side: 'L' | 'R') => roster[side] ? data.players.filter((p) => p.group === roster[side]).sort((a, b) => a.num - b.num) : []
  /** the name of the player with this number in the side's group (the keeper: the group's goalkeeper) */
  const nameOf = (side: 'L' | 'R', team: Team, l: string | undefined) => {
    const r = rosterOf(side)
    return (team === 'k' ? r.find((p) => p.pos === 'GK') : r.find((p) => String(p.num) === l && p.pos !== 'GK') ?? r.find((p) => String(p.num) === l))?.name
  }
  /** the team cards show their players list; open by default where there is room */
  const [opened, setOpened] = useState(() => { const roomy = typeof window === 'undefined' || (window.innerHeight >= 500 && window.innerWidth >= 700); return { L: roomy, R: roomy } })
  const stageRef = useRef<HTMLDivElement>(null)
  const [flash, setFlash] = useState('')
  const flashT = useRef<ReturnType<typeof setTimeout>>(undefined)
  const say = (msg: string, ms: number) => { clearTimeout(flashT.current); setFlash(msg); flashT.current = setTimeout(() => setFlash(''), ms) }
  /** size given to new equipment */
  const [kitSize, setKitSize] = useState(() => (initial ? initial.bs ?? 1 : 0.75))
  const addItem = (it: Item) => { commit(withField(sc, [...fieldPairs(sc), [it, kitSize]])); setSelItem(sc.field.length) }

  useEffect(() => {
    // capture first, so Escape closes only the board and not the form under it
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onEscape.current() } }
    window.addEventListener('keydown', k, true)
    return () => window.removeEventListener('keydown', k, true)
  }, [])

  const balls = sc.balls ?? []
  const view = viewOf(sc)
  // tracks padded to every step (the scene keeps them short; ballAt needs an entry per step)
  const ballsP = balls.map((tr) => (tr.length ? padTo(tr, sc.steps) : tr))
  const commit = (next: BookScene) => { setHist((h) => [...h.slice(-40), sc]); setFut([]); setSc(next) }
  const undo = () => { const h = hist[hist.length - 1]; if (!h) return; setHist(hist.slice(0, -1)); setFut([...fut, sc]); setSc(h); setS((x) => Math.min(x, h.steps - 1)); setPreview(false) }
  const redo = () => { const f = fut[fut.length - 1]; if (!f) return; setFut(fut.slice(0, -1)); setHist([...hist, sc]); setSc(f); setS((x) => Math.min(x, f.steps - 1)); setPreview(false) }

  const toPt = (e: React.PointerEvent): Pt => {
    const m = ctm()
    if (!m) return [0, 0]
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    return [p.x, p.y]
  }
  const hitAt = (at: Pt, only?: 'p' | 'b'): Hit | null => {
    let best: Hit | null = null, bd = Infinity
    // on a phone the pitch is small: keep every target at least ~22px wide for a finger
    const px = (svgRef.current?.getBoundingClientRect().width ?? 600) / (rot ? 110 : 200)
    const consider = (h: Hit, d: number, r0: number) => { const r = Math.max(r0, 11 / px); if (d < r && d - r * 0.3 < bd) { bd = d - r * 0.3; best = h } }
    if (only !== 'b') sc.players.forEach((p) => consider({ kind: 'p', id: p.id }, dist(posAt(sc, p, s), at), 6.5 * (sc.ps ?? 1)))
    if (only !== 'p') ballsP.forEach((tr, i) => { const b = ballAt(sc, tr, s); if (b) consider({ kind: 'b', i }, dist(b, at), 4.5) })
    if (!only) sc.field.forEach((it, i) => { if (MOVABLE.has(it[0])) consider({ kind: 'i', i }, itemDist(it, at), it[0] === 'mark' ? 3.5 : 6 * (sc.fs?.[i] ?? 1)) })
    return best
  }
  const down = (e: React.PointerEvent) => {
    if (preview) return
    const at = toPt(e)
    const h = hitAt(at)
    if (tool === 'move') {
      setSelItem(h?.kind === 'i' && SCALABLE.has(sc.field[h.i][0]) ? h.i : null)
      if (!h) return
      ;(e.target as Element).setPointerCapture?.(e.pointerId)
      setHist((x) => [...x.slice(-40), sc])
      drag.current = { hit: h, moved: false, last: at, ...(h.kind === 'p' && s > 0 ? { trail: [] } : {}) }
      return
    }
    if (tool === 'line') {
      ;(e.target as Element).setPointerCapture?.(e.pointerId)
      const p = clampPt(at, view)
      setDraft([p, p])
      return
    }
    if (tool === 'del') {
      if (!h) return
      if (h.kind === 'p') commit(removePlayer(sc, h.id))
      else if (h.kind === 'b') { commit({ ...sc, balls: balls.filter((_, i) => i !== h.i) }) }
      else { commit(withField(sc, fieldPairs(sc).filter((_, i) => i !== h.i))); setSelItem(null) }
      return
    }
    // add tools
    const kind = tool.slice(4)
    const pt = clampPt(at, view)
    if (kind === 'ball') {
      const p = hitAt(at, 'p')
      const tr: BallStep[] = [...Array(s).fill(0), p?.kind === 'p' ? p.id : pt]
      commit({ ...sc, balls: [...balls, tr] })
      return
    }
    if (kind === 'text') {
      if (text.trim()) addItem(['text', pt[0], pt[1], text.trim()])
      else document.getElementById('tb-text')?.focus()
      return
    }
    if (kind.length === 1) {
      const team = kind as Team
      const id = nextId(sc, team)
      // field players get a number (as in the books), the coach a T; keepers stay plain
      const l = team === 'c' ? 'T' : team === 'k' ? undefined : freeNumber(sc.players, team)
      commit({ ...sc, players: [...sc.players, { id, t: team, p: [pt], ...(l ? { l } : {}) }] })
      return
    }
    const kit = KIT.find((k) => k.key === kind)
    if (kit) addItem(kit.make(pt[0], pt[1]))
  }
  const move = (e: React.PointerEvent) => {
    if (draft) { const p = clampPt(toPt(e), view); setDraft([draft[0], p]); return }
    const d = drag.current
    if (!d) return
    const raw = toPt(e), at = clampPt(raw, view)
    const dx = raw[0] - d.last[0], dy = raw[1] - d.last[1]
    d.last = raw
    d.moved = true
    const h = d.hit
    d.trail?.push(at)
    setSc((cur) => h.kind === 'p' ? movePlayer(cur, h.id, s, at)
      : h.kind === 'b' ? setBall(cur, h.i, s, at)
      : { ...cur, field: cur.field.map((it, i) => (i === h.i ? shiftItem(it, dx, dy) : it)) })
  }
  const up = (e: React.PointerEvent) => {
    if (draft) {
      const [a, b] = draft
      setDraft(null)
      if (dist(a, b) > 4) commit(withField(sc, [...fieldPairs(sc), [['mark', a[0], a[1], b[0], b[1], line.type + line.end + line.col + line.w], 1]]))
      return
    }
    const d = drag.current
    drag.current = null
    if (!d) return
    if (!d.moved) { setHist((x) => x.slice(0, -1)); return }
    setFut([]) // a drag is a new change: nothing undone can come back after it
    if (d.hit.kind === 'p' && d.trail) { const id = d.hit.id, tr = d.trail; setSc((cur) => routeFromTrail(cur, id, s, tr)) }
    if (d.hit.kind === 'b') {
      // dropped on a player: the player receives the ball
      const i = d.hit.i
      const p = hitAt(toPt(e), 'p')
      const at = clampPt(toPt(e), view)
      if (p?.kind === 'p') setSc((cur) => setBall(cur, i, s, p.id))
      else if (s > 0 && inGoal(sc, at)) setSc((cur) => setBall(cur, i, s, [at[0], at[1], 1])) // dropped in a goal: a shot
    }
  }

  const addStep = () => { commit({ ...sc, steps: sc.steps + 1 }); setS(sc.steps); setTool('move') }
  const delStep = () => {
    if (sc.steps < 2) return
    const cut = <T,>(a: T[]) => (a.length > s ? [...a.slice(0, s), ...a.slice(s + 1)] : a)
    commit({ ...sc, steps: sc.steps - 1, players: sc.players.map((p) => ({ ...p, p: p.p.length > 1 ? cut(p.p) : p.p })), balls: balls.map((tr) => (tr.length > 1 ? cut(tr) : tr)) })
    setS(Math.max(0, s - 1))
  }
  const setField = (f: PitchKind | 'free') => {
    let rest = fieldPairs(sc).filter(([it]) => it[0] !== 'pitch')
    if (f !== 'free') {
      // the big goals on the goal lines follow the pitch: both on a full pitch, one on a half, none in the middle zone
      const onLine = (it: Item) => it[0] === 'goal' && (((it[1] === 4 || it[1] === 196) && it[2] === 55) || (it[1] === 100 && it[2] === 4))
      const size = rest.find(([it]) => onLine(it))?.[1] ?? kitSize
      rest = rest.filter(([it]) => !onLine(it))
      const want: [number, 'r' | 'l'][] = BOTH_GOALS[f] ? [[4, 'r'], [196, 'l']] : f === 'half' || f === 'box' || f === 'right' ? [[196, 'l']] : f === 'halfL' || f === 'left' ? [[4, 'r']] : []
      rest = [...want.map(([x, d]): [Item, number] => [['goal', x, 55, d, BOTH_GOALS[f] ?? 12], size]), ...(f === 'halfT' ? [[['goal', 100, 4, 'd', 12], size] as [Item, number]] : []), ...rest]
    }
    commit(withField(sc, f === 'free' ? rest : [[['pitch', f], 1], ...rest]))
    setSelItem(null)
    const [x0, w] = viewOf({ field: f === 'free' ? [] : [['pitch', f]] })
    const out = sc.players.filter((p) => { const x = posAt(sc, p, s)[0]; return x < x0 || x > x0 + w }).length
    if (out) say(t('bOutside').replace('{n}', String(out)), 5000)
  }
  const fieldNow = (sc.field.find((it) => it[0] === 'pitch')?.[1] as PitchKind | undefined) ?? 'free'
  const fileName = () => (name.trim() || t('board')).replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 60)
  const vidAc = useRef<AbortController | null>(null)
  useEffect(() => () => vidAc.current?.abort(), []) // leaving the board mid-recording stops the recorder
  const startVideo = async () => {
    if (!hasPremium(access)) { setWall(true); return }
    const v = await import('./boardVideo')
    if (!v.canRecord()) { setVid({ err: true }); return }
    const ac = new AbortController()
    vidAc.current = ac
    setPop(null); setPreview(false)
    setVid({ f: 0, ac })
    try {
      const r = await v.recordScene({ scene: played(sc), lang, title: name.trim(), labels: { ready: t('ready'), end: t('finalPos') }, signal: ac.signal, onProgress: (f) => setVid((x) => (x && 'f' in x ? { ...x, f } : x)) })
      v.saveFile(r.blob, fileName() + '.' + r.ext)
      setVid({ file: r.blob, ext: r.ext })
    } catch (e) {
      setVid((e as Error)?.name === 'AbortError' ? null : { err: true })
    }
  }
  const save = () => {
    if (!name.trim()) { setPreview(false); setPop('menu'); setTimeout(() => document.getElementById('tb-name')?.focus(), 30); return }
    onSave(sc, name.trim(), fresh)
  }
  const newBoard = () => {
    if (!same(sc, blankScene()) && !window.confirm(t('bNewAsk'))) return
    commit(blankScene()); setS(0); setPreview(false); setPop(null); setSelItem(null); setName(''); setFresh(true)
  }
  /** the drawing of the step on screen as a picture: shared on phones, downloaded elsewhere */
  const shareImage = async () => {
    setPreview(false); setPop(null)
    await new Promise((r) => setTimeout(r, 60))
    const svg = svgRef.current
    if (!svg) return
    const W = 1600, H = Math.round((W * 110) / view[1]), CAP = 64
    const copy = svg.cloneNode(true) as SVGSVGElement
    copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    copy.setAttribute('width', String(W)); copy.setAttribute('height', String(H))
    copy.setAttribute('font-family', "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif")
    copy.removeAttribute('style')
    if (sc.bg === 'white') copy.setAttribute('style', `--pl: ${WHITE_INK}`)
    // an upright pitch is shared level, like every other picture of the board
    copy.setAttribute('viewBox', `${view[0]} 0 ${view[1]} 110`)
    copy.querySelector('g.rot')?.removeAttribute('transform')
    const img = new Image()
    await new Promise((ok, bad) => { img.onload = ok; img.onerror = bad; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(((x) => (sc.bg === 'white' ? inkForWhite(x) : x))(new XMLSerializer().serializeToString(copy))) }).catch(() => null)
    const c = document.createElement('canvas')
    c.width = W; c.height = H + CAP
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#163F2A'; ctx.fillRect(0, 0, W, H + CAP)
    ctx.drawImage(img, 0, 0, W, H)
    ctx.textBaseline = 'middle'
    ctx.font = '600 28px system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
    ctx.fillStyle = '#fff'
    ctx.fillText((name.trim() || t('board')) + (sc.steps > 1 ? ` · ${s === 0 ? t('bStart') : t('bStep') + ' ' + s}` : ''), 28, H + CAP / 2)
    ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(255,255,255,.75)'
    ctx.fillText('Pro Football', W - 28, H + CAP / 2)
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/png'))
    if (!blob) return
    const file = new File([blob], fileName() + '.png', { type: 'image/png' })
    const nav = navigator as Navigator & { canShare?: (d: unknown) => boolean }
    if (nav.canShare?.({ files: [file] }) && matchMedia('(pointer: coarse)').matches && !(await import('../telegram')).inTelegram()) {
      try { await nav.share({ files: [file], title: name.trim() || t('board') }); return } catch (e) { if ((e as Error)?.name === 'AbortError') return }
    }
    const v = await import('./boardVideo')
    await v.saveFile(blob, file.name)
    say(t('bImgDone'), 2200)
  }
  // many steps on a narrow screen: the current one stays in sight
  useEffect(() => { stageRef.current?.querySelector('.bd-steps [aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' }) }, [s, sc.steps, preview])
  /** the grass around the pitch carries on the pitch's own stripes */
  useLayoutEffect(() => {
    const st = stageRef.current
    if (!st) return
    const fit = () => {
      const svg = st.querySelector('svg.pitch') as SVGSVGElement | null
      if (!svg) return
      const a = st.getBoundingClientRect(), r = svg.getBoundingClientRect()
      if (!r.width) return
      const v = viewOf(sc)
      const k = (rot ? r.height : r.width) / v[1]
      st.style.setProperty('--sw', (k * 21.33).toFixed(2) + 'px')
      st.style.setProperty('--sx', (rot ? r.top - a.top + (v[0] + v[1] - 14.67) * k : r.left - a.left + (4 - v[0]) * k).toFixed(2) + 'px')
      st.classList.toggle('bd-up', rot)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(st)
    const svg = st.querySelector('svg.pitch')
    if (svg) ro.observe(svg)
    return () => ro.disconnect()
  })


  const hintKey: Key = tool === 'move' ? (s === 0 ? 'bHintStart' : 'bHintMove')
    : tool === 'del' ? 'bHintDel'
    : tool === 'line' ? 'bHintLine'
    : tool === 'add:text' ? 'bHintText'
    : 'bHintAdd'
  const kitBtn = (v: Tool, label: string, icon: React.ReactNode) => (
    <button type="button" key={v} className="tb-kitbtn" aria-pressed={tool === v} onClick={() => { setTool(v); setPreview(false) }} title={label} aria-label={label}>{icon}</button>
  )
  const dot = (team: Team) => <svg viewBox="-6 -6 12 12" width="18" height="18"><circle r={4.6} fill={TEAM[team].fill} stroke={team === 'w' || team === 'y' ? '#1C2A22' : '#fff'} strokeWidth={1.2} /></svg>
  /** a small picture of a kit item, drawn with the board's own shapes */
  const kitIc = (k: Kit) => { const r = (k.box ?? 16) / 2; const it = k.make(0, 0); const shown = (it[0] === 'goal' || it[0] === 'mini') ? ([it[0], 0, -r * 0.25, 'u', it[0] === 'goal' ? 22 : 11] as Item) : it; return <svg viewBox={`${-r} ${-r} ${r * 2} ${r * 2}`} width="26" height="26"><g>{item(shown, 0, fid + 'net')}</g></svg> }
  const ballIc = <svg viewBox="-5 -5 10 10" width="24" height="24">{soccerBall(0, 0, 4, "b", false)}</svg>
  const lineIc = (st: string) => <svg viewBox="0 0 30 12" width="34" height="14"><rect width="30" height="12" rx="2.5" fill="#2E8B57" />{item(['mark', 3, 8, 26, 5, st], 0, fid + 'net')}</svg>

  const pick = (v: Tool) => { setTool(v); setPreview(false); setPop(null) }
  const popBtn = (k: Pop, label: string, icon: React.ReactNode, active: boolean) => (
    <button type="button" className="tbb-big" aria-pressed={pop === k || active} aria-expanded={pop === k} onClick={() => { setPreview(false); setPop(pop === k ? null : k) }}>
      <span className="tbb-bigic" aria-hidden="true">{icon}</span><span>{label}</span>
    </button>
  )
  const actBtn = (v: Tool, label: string, icon: React.ReactNode) => (
    <button type="button" className="tbb-act" aria-pressed={!preview && tool === v} onClick={() => pick(v)} title={label}>
      <span className="tbb-actic" aria-hidden="true">{icon}</span><span>{label}</span>
    </button>
  )
  /** side rails: each team's players stand beside the pitch; tap one to put it on, or drag it to a spot */
  const railRef = useRef<null | { team: Team; l?: string; side: 'L' | 'R'; sx: number; sy: number; moved: boolean }>(null)
  const [ghost, setGhost] = useState<null | { team: Team; l?: string; x: number; y: number }>(null)
  const putPlayer = (team: Team, l: string | undefined, pt: Pt, n?: string) =>
    commit({ ...sc, players: [...sc.players, { id: nextId(sc, team), t: team, p: [clampPt(pt, view)], ...(l ? { l } : {}), ...(n ? { n } : {}) }] })
  const railSpot = (team: Team, l: string | undefined, side: 'L' | 'R'): Pt => {
    if (team === 'k') return [side === 'L' ? 10 : 190, 55]
    const n = Number(l ?? 1) - 1
    // a 4-4-2-like spread on the team's own half, so tapped players don't land on each other
    const rows: Pt[] = [[24, 22], [24, 44], [24, 66], [24, 88], [52, 18], [52, 41], [52, 69], [52, 92], [78, 40], [78, 70], [66, 55]]
    const [x, y] = rows[n % rows.length]
    return [view[0] + ((side === 'L' ? x : 200 - x) * view[1]) / 200, y]
  }
  const railDown = (e: React.PointerEvent, team: Team, l: string | undefined, side: 'L' | 'R') => {
    e.preventDefault()
    ;(e.currentTarget as Element).setPointerCapture?.(e.pointerId)
    railRef.current = { team, l, side, sx: e.clientX, sy: e.clientY, moved: false }
  }
  const railMove = (e: React.PointerEvent) => {
    const r = railRef.current
    if (!r) return
    if (!r.moved && Math.hypot(e.clientX - r.sx, e.clientY - r.sy) > 6) r.moved = true
    if (r.moved) setGhost({ team: r.team, l: r.l, x: e.clientX, y: e.clientY })
  }
  const railUp = (e: React.PointerEvent) => {
    const r = railRef.current
    railRef.current = null
    setGhost(null)
    if (!r || e.type === 'pointercancel') return
    if (!r.moved) { putPlayer(r.team, r.l, railSpot(r.team, r.l, r.side), nameOf(r.side, r.team, r.l)); return }
    const m = ctm()
    if (!m) return
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    if (p.x < view[0] || p.x > view[0] + view[1] || p.y < 0 || p.y > 110) return
    putPlayer(r.team, r.l, [p.x, p.y], nameOf(r.side, r.team, r.l))
  }
  const token = (team: Team, l: string | undefined, size = 26) => (
    <svg viewBox="-6 -6 12 12" width={size} height={size} aria-hidden="true">
      <circle r={5.2} fill={TEAM[team].fill} stroke={team === 'w' || team === 'y' ? '#1C2A22' : '#fff'} strokeWidth={0.9} />
      {l && <text y={2} textAnchor="middle" fontSize={5.4} fontWeight={700} fill={team === 'w' || team === 'y' ? '#1C2A22' : '#fff'}>{l}</text>}
    </svg>
  )
  /** each side's team: its colour can be changed; the left team attacks to the right */
  const teamOf = (side: 'L' | 'R'): Team => sides[side]
  const sideOfPt = (pt: Pt): 'L' | 'R' => (pt[0] < view[0] + view[1] / 2 ? 'L' : 'R')
  /** a team's own players on the pitch (and the keeper standing in its half) */
  const ofSide = (side: 'L' | 'R') => (p: BookScene['players'][number]) => p.t === teamOf(side) || (p.t === 'k' && sideOfPt(posAt(sc, p, 0)) === side)
  /** put a whole team on the pitch in a formation, replacing that side's players */
  const applyFormation = (side: 'L' | 'R', f: string) => {
    const lines = f.split('-').map(Number)
    const team = teamOf(side)
    const kept = sc.players.filter((p) => !ofSide(side)(p))
    const base: BookScene = { ...sc, players: kept, balls: (sc.balls ?? []).map((tr) => tr.map((b) => (typeof b === 'string' && !kept.some((p) => p.id === b) ? posAt(sc, sc.players.find((p) => p.id === b)!, 0) : b))) }
    const mapX = (x: number) => view[0] + ((side === 'L' ? x : 200 - x) * view[1]) / 200
    const add: BookScene['players'] = []
    const own = rosterOf(side), gk = own.find((p) => p.pos === 'GK'), field = own.filter((p) => p !== gk)
    const keeper = { id: nextId({ ...base, players: [...kept, ...add] }, 'k'), t: 'k' as Team, p: [[mapX(10), 55] as Pt], ...(gk ? { n: gk.name } : {}) }
    add.push(keeper)
    let n = 0 // shirts 2, 3, …: number 1 is the keeper's
    lines.forEach((cnt, k) => {
      const x = lines.length === 1 ? 50 : 20 + (k * (80 - 20)) / (lines.length - 1)
      const gap = cnt > 1 ? Math.min(24, 84 / (cnt - 1)) : 0
      for (let i = 0; i < cnt; i++) {
        n++
        const rp = field[n - 1]
        add.push({ id: nextId({ ...base, players: [...kept, ...add] }, team), t: team, l: String(rp ? rp.num : n + 1), ...(rp ? { n: rp.name } : {}), p: [[Math.round(mapX(x) * 2) / 2, Math.round((55 + (i - (cnt - 1) / 2) * gap) * 2) / 2] as Pt] })
      }
    })
    commit({ ...base, players: [...kept, ...add] })
    setPop(null)
  }
  const clearSide = (side: 'L' | 'R') => {
    let next = sc
    sc.players.filter(ofSide(side)).forEach((p) => { next = removePlayer(next, p.id) })
    commit(next); setPop(null)
  }
  const setSideTeam = (side: 'L' | 'R', tm: Team) => {
    const old = teamOf(side)
    const other = side === 'L' ? 'R' : 'L'
    if (tm === old) return
    // the other side swaps if it had this colour, so the two teams never share one
    const swap = sides[other] === tm
    setSides({ ...sides, [side]: tm, ...(swap ? { [other]: old } : {}) } as Record<'L' | 'R', Team>)
    commit({ ...sc, players: sc.players.map((p) => (p.t === old ? { ...p, t: tm } : swap && p.t === tm ? { ...p, t: old } : p)) })
  }
  const badge = (tm: Team, size = 46) => (
    <svg viewBox="0 0 40 46" width={size} height={size * 1.15} aria-hidden="true">
      <path d="M20 2L37 8V22C37 33 29.5 40.5 20 44C10.5 40.5 3 33 3 22V8Z" fill={TEAM[tm].fill} stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M14 14L17.5 12.5Q20 15 22.5 12.5L26 14L29 18.5L26 20.5L25 19.5V31H15V19.5L14 20.5L11 18.5Z" fill="none" stroke={tm === 'w' || tm === 'y' ? '#1C2A22' : '#fff'} strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  )
  const team = (side: 'L' | 'R') => {
    const tm = teamOf(side)
    const open = opened[side]
    const used = new Set(sc.players.filter((p) => p.t === tm).map((p) => p.l))
    const btn = (t2: Team, l: string | undefined, label: string, dim = false) => (
      <button type="button" key={t2 + (l ?? '')} className={'tb-tok' + (dim ? ' used' : '')} title={label} aria-label={label}
        onPointerDown={(e) => railDown(e, t2, l, side)} onPointerMove={railMove} onPointerUp={railUp} onPointerCancel={railUp}>{token(t2, l)}</button>
    )
    const name2 = t(side === 'L' ? 'bTeamL' : 'bTeamR')
    const panel: Pop = side === 'L' ? 'teamL' : 'teamR'
    return (
      <div className={'bd-team bd-team-' + side + (open ? ' open' : '')} role="group" aria-label={name2} onPointerDown={(e) => e.stopPropagation()}>
        <button type="button" className="bd-fold" aria-expanded={open} aria-label={t(open ? 'bFold' : 'bUnfold')} title={t(open ? 'bFold' : 'bUnfold')} onClick={() => setOpened({ ...opened, [side]: !open })}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d={(side === 'L') === open ? 'M13 6l-6 6 6 6M19 6l-6 6 6 6' : 'M11 6l6 6-6 6M5 6l6 6-6 6'} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <button type="button" className="bd-badge" aria-label={name2 + ': ' + t('bTeamColor')} aria-expanded={pop === panel} onClick={() => setPop(pop === panel ? null : panel)}>{badge(tm)}</button>
        <button type="button" className="bd-form" aria-label={t('bFormation')} aria-expanded={pop === panel} onClick={() => setPop(pop === panel ? null : panel)}>
          <svg viewBox="0 0 34 20" width="34" height="20" aria-hidden="true"><rect x="1" y="1" width="32" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M17 1V19" stroke="currentColor" strokeWidth="1.2" /><circle cx="17" cy="10" r="3" fill="none" stroke="currentColor" strokeWidth="1.2" />{[[6, 6], [6, 14], [11, 10], [23, 10], [28, 6], [28, 14]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" fill="currentColor" />)}</svg>
          <span>{t('bFormation')}</span>
        </button>
        {open && <div className="bd-toks">
          {btn('k', undefined, t('bKeeper'))}
          {rosterOf(side).length
            ? rosterOf(side).filter((p) => p.pos !== 'GK').map((p) => btn(tm, String(p.num), `${p.num} ${p.name}`, used.has(String(p.num))))
            : Array.from({ length: 11 }, (_, i) => String(i + 1)).map((l) => btn(tm, l, name2 + ' ' + l, used.has(l)))}
        </div>}
      </div>
    )
  }
  const teamPanel = (side: 'L' | 'R') => (
    <div className={'bd-panel bd-p-team' + side} role="dialog" aria-label={t(side === 'L' ? 'bTeamL' : 'bTeamR')} onPointerDown={(e) => e.stopPropagation()}>
      <div className="tb-pophead"><b>{t(side === 'L' ? 'bTeamL' : 'bTeamR')}</b><button type="button" className="tb-x" onClick={() => setPop(null)} aria-label={t('cancel')}>✕</button></div>
      <span className="bd-cap">{t('bTeamColor')}</span>
      <div className="bd-cols">{SIDE_TEAMS.map(([tm, k]) => <button type="button" key={tm} className="bd-col" aria-pressed={teamOf(side) === tm} title={t(k)} aria-label={t(k)} onClick={() => setSideTeam(side, tm)}><i style={{ background: TEAM[tm].fill }} /></button>)}</div>
      {data.groups.some((g) => data.players.some((p) => p.group === g)) && <>
        <span className="bd-cap">{t('bMyTeam')}</span>
        <div className="bd-forms">
          <button type="button" aria-pressed={!roster[side]} onClick={() => setRoster({ ...roster, [side]: null })}>{t('bNumbers')}</button>
          {data.groups.filter((g) => data.players.some((p) => p.group === g)).map((g) => <button type="button" key={g} aria-pressed={roster[side] === g} onClick={() => setRoster({ ...roster, [side]: g })}>{g}</button>)}
        </div>
      </>}
      <span className="bd-cap">{t('bFormation')}</span>
      <p className="tb-note">{t('bFormHint')}</p>
      {FORMATIONS.map(([n, list]) => (
        <div key={n} className="bd-forms"><span>{n}×{n}</span>{list.map((f) => <button type="button" key={f} onClick={() => applyFormation(side, f)}>{f}</button>)}</div>
      ))}
      <button type="button" className="btn ghost small bd-clear" onClick={() => clearSide(side)}><Ic n="erase" /> {t('bTeamClear')}</button>
    </div>
  )
  const lineSet = (patch: Partial<typeof line>) => { setLine({ ...line, ...patch }); setTool('line'); setPreview(false) }
  const isLine = !preview && tool === 'line'
  /** the tools panel: move / delete, the line tool with its style, and quick equipment */
  const toolsPanel = (
    <div className="bd-panel bd-p-tools" role="dialog" aria-label={t('bTools')} onPointerDown={(e) => e.stopPropagation()}>
      <div className="tb-pophead"><b>{t('bTools')}</b><button type="button" className="tb-x" onClick={() => setPop(null)} aria-label={t('cancel')}>✕</button></div>
      <div className="bd-row">
        {actBtn('move', t('bMove'), <Ic n="move" />)}
        {actBtn('del', t('del'), <Ic n="erase" />)}
      </div>
      <span className="bd-cap">{t('bLines')}</span>
      <div className={'bd-lines' + (isLine ? ' on' : '')} role="group" aria-label={t('bLines')}>
        <div className="tbb-grid tbb-g3">{L_TYPES.map(([v, k]) => <button type="button" key={v} aria-pressed={isLine && line.type === v} title={t(k)} aria-label={t(k)} onClick={() => lineSet({ type: v })}>{lineIc(v + 'n' + line.col + line.w)}</button>)}</div>
        <div className="tbb-grid tbb-g2">{L_ENDS.map(([v, k]) => <button type="button" key={v} aria-pressed={isLine && line.end === v} title={t(k)} aria-label={t(k)} onClick={() => lineSet({ end: v })}>{lineIc('s' + v + line.col + line.w)}</button>)}</div>
        <div className="tbb-grid tbb-w">{[1, 2, 3, 4].map((w) => <button type="button" key={w} aria-pressed={isLine && line.w === w} aria-label={t('lWidth') + ' ' + w} onClick={() => lineSet({ w })}><i style={{ width: 2 + w * 2.5, height: 2 + w * 2.5 }} /></button>)}</div>
        <div className="bd-cols">{L_COLS.map(([v, k, c]) => <button type="button" key={v} className="bd-col" aria-pressed={line.col === v} title={t(k)} aria-label={t(k)} onClick={() => lineSet({ col: v })}><i style={{ background: c }} /></button>)}</div>
      </div>
      <span className="bd-cap">{t('bQuick')}</span>
      <div className="tb-kit tb-qkit">
        {kitBtn('add:ball', t('bBall'), ballIc)}
        {QUICK_KIT.map((key) => { const k = KIT.find((x) => x.key === key); return k ? <span key={key}>{kitBtn('add:' + k.key, t(k.label) + (k.col ? ' · ' + t(k.col) : ''), kitIc(k))}</span> : null })}
      </div>
    </div>
  )
  const playersIc = <svg viewBox="0 0 30 22" width="34" height="26"><circle cx="10" cy="11" r="7" fill={TEAM.r.fill} stroke="#fff" strokeWidth="1.6" /><circle cx="21" cy="11" r="7" fill={TEAM.b.fill} stroke="#fff" strokeWidth="1.6" /></svg>
  const kitBig = <svg viewBox="-9 -7 18 14" width="34" height="26">{item(['cone', 3.5, 0.5, 'o'], 0, fid + 'net')}{soccerBall(-3.5, 2, 3.2, 'kb', false)}</svg>
  const fieldIc = <svg viewBox="0 0 30 20" width="34" height="24"><rect x="1" y="1" width="28" height="18" rx="2" fill="#5F9B3C" stroke="#fff" strokeWidth="1.2" /><path d="M15 1V19" stroke="#fff" strokeWidth="1.2" /><circle cx="15" cy="10" r="3.4" fill="none" stroke="#fff" strokeWidth="1.2" /></svg>
  const sizeRow = (label: string, cur: number, min: number, max: number, set: (v: number) => void) => (
    <div className="tb-size">
      <span>{label}</span>
      <button type="button" className="tb-tool" aria-label={t('bSmaller')} disabled={cur <= min} onClick={() => set(Math.max(min, Math.round((cur - 0.1) * 10) / 10))}>−</button>
      <input type="range" min={min} max={max} step={0.1} value={cur} aria-label={label} onChange={(e) => set(Number(e.target.value))} />
      <button type="button" className="tb-tool" aria-label={t('bBigger')} disabled={cur >= max} onClick={() => set(Math.min(max, Math.round((cur + 0.1) * 10) / 10))}>+</button>
      <b>{Math.round(cur * 100)}%</b>
    </div>
  )
  const kitSizeRow = () => {
    const one = selItem !== null && sc.field[selItem] ? selItem : null
    const cur = one !== null ? sc.fs?.[one] ?? 1 : kitSize
    const set = (v: number) => {
      v = clampSize(v)
      if (one !== null) { commit(withField(sc, fieldPairs(sc).map(([it, z], i) => [it, i === one ? v : z]))); return }
      // nothing picked: every piece of equipment and the balls, and new equipment too
      setKitSize(v)
      const sizes = sizesOf(sc).map((z, i) => (SCALABLE.has(sc.field[i][0]) ? v : z))
      commit({ ...withField(sc, sc.field.map((it, i) => [it, sizes[i]])), bs: v === 1 ? undefined : v })
    }
    return <>{sizeRow(t(one !== null ? 'bSizeOne' : 'bSizeAll'), cur, 0.4, 2, set)}<p className="tb-note">{t(one !== null ? 'bSizeHintOne' : 'bSizeHintAll')}</p></>
  }

  const toolIc = tool === 'del' ? <Ic n="erase" /> : tool === 'line' ? lineIc(line.type + line.end + line.col + line.w) : <Ic n="move" />
  const bigBtn = (label: string, icon: React.ReactNode, onClick: () => void, opts: { on?: boolean; dis?: boolean; cls?: string; title?: string } = {}) => (
    <button type="button" className={'tbb-act' + (opts.cls ? ' ' + opts.cls : '')} aria-pressed={opts.on} disabled={opts.dis} onClick={onClick} title={opts.title ?? label}>
      <span className="tbb-actic" aria-hidden="true">{icon}</span><span>{label}</span>
    </button>
  )

  return (
    <div className="board bd2" role="dialog" aria-modal="true" aria-label={t('board')}>
      <div className="bd-stage" ref={stageRef} onPointerDown={() => pop && setPop(null)}>
        {preview ? (
          <div className="bd-fit bd-playbox"><div className="tb-play"><BookPlayer key={JSON.stringify(sc).length + ':' + sc.steps} scene={played(sc)} autoPlay fit rot={rot} /></div></div>
        ) : (
          <div className="bd-fit tb-fitbox">
          <Frame id={fid} view={view} rot={rot} bg={sc.bg} svg={{ ref: svgRef, onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up, className: 'pitch tb-svg', style: { touchAction: 'none' }, 'aria-hidden': false, 'aria-label': t('board') }}>
            {sc.field.map((it, i) => fieldItem(it, i, fid + 'net', sc.fs?.[i]))}
            {selItem !== null && sc.field[selItem] && (() => { const it = sc.field[selItem]; const [x, y] = it[0] === 'ladder' ? [((it[1] as number) + (it[3] as number)) / 2, ((it[2] as number) + (it[4] as number)) / 2] : [it[1] as number, it[2] as number]; return <circle cx={x} cy={y} r={(it[0] === 'goal' ? 13 : it[0] === 'ladder' ? 10 : 6.5) * (sc.fs?.[selItem] ?? 1)} fill="none" stroke="#FFE45C" strokeWidth={0.6} strokeDasharray="1.6 1.2" pointerEvents="none" /> })()}
            {all && sc.steps > 1 && <MarkPaths scene={sc} ms={marks(sc, 0, sc.steps - 1)} id={fid} opacity={0.35} />}
            {s > 0 && <>
              {sc.players.map((p) => { const a = posAt(sc, p, s - 1), b = posAt(sc, p, s); return dist(a, b) > 1.5 ? <circle key={'g' + p.id} cx={a[0]} cy={a[1]} r={4.4 * (sc.ps ?? 1)} fill={TEAM[p.t].fill} opacity={0.3} /> : null })}
              <MarkPaths scene={sc} ms={marks(sc, s - 1, s)} id={fid} />
            </>}
            {draft && dist(draft[0], draft[1]) > 1 && item(['mark', ...draft[0], ...draft[1], line.type + line.end + line.col + line.w], 999, fid + 'net')}
            {sc.players.map((p) => playerDot(p.t, posAt(sc, p, s), p.l, 'p' + p.id, sc.ps, p.n))}
            {ballsP.map((tr, i) => { const b = ballAt(sc, tr, s); return b ? ballDot(b, 'b' + i, sc.bs) : null })}
          </Frame>
          </div>
        )}

        {!preview && (
          <div className="bd-steps" role="group" aria-label={t('stepsTitle')} onPointerDown={(e) => e.stopPropagation()}>
            {Array.from({ length: sc.steps }, (_, k) => (
              <button type="button" key={k} aria-pressed={s === k} onClick={() => setS(k)}>{k === 0 ? t('bStart') : `${k}`}</button>
            ))}
            <button type="button" className="tb-add" onClick={addStep}>+ {t('bStep')}</button>
            {sc.steps > 1 && s > 0 && <button type="button" className="tb-delstep" onClick={delStep} aria-label={t('bDelStep')} title={t('bDelStep')}>✕</button>}
          </div>
        )}
        {!preview && team('L')}
        {!preview && team('R')}
        {!preview && pop === 'teamL' && teamPanel('L')}
        {!preview && pop === 'teamR' && teamPanel('R')}

        <button type="button" className="bd-tile bd-tile-menu" aria-expanded={pop === 'menu'} onPointerDown={(e) => e.stopPropagation()} onClick={() => setPop(pop === 'menu' ? null : 'menu')}>
          <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M3.5 11.5L12 4l8.5 7.5M6 9.8V20h4.5v-5.5h3V20H18V9.8" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span>{t('bMenu')}</span>
        </button>
        {!preview && (
          <button type="button" className="bd-tile bd-tile-tools" aria-expanded={pop === 'tools'} onPointerDown={(e) => e.stopPropagation()} onClick={() => setPop(pop === 'tools' ? null : 'tools')}>
            <span className="bd-tileic" aria-hidden="true">{toolIc}</span>
            <span>{t('bTools')}</span>
          </button>
        )}
        {pop === 'menu' && (
          <div className="bd-panel bd-p-menu" role="dialog" aria-label={t('bMenu')} onPointerDown={(e) => e.stopPropagation()}>
            <div className="tb-pophead"><b>{t('bMenu')}</b><button type="button" className="tb-x" onClick={() => setPop(null)} aria-label={t('cancel')}>✕</button></div>
            <button type="button" className="btn ghost small bd-back" onClick={tryClose}>← {t('back')}</button>
            <label className="bd-cap" htmlFor="tb-name">{t('bName')}</label>
            <input id="tb-name" className="tb-name" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('bName')} onKeyDown={(e) => { if (e.key === 'Enter') save() }} />
            <button type="button" className="btn small" onClick={save}><Ic n="check" /> {t('bKeep')}</button>
            <label className="tb-check"><input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} /> {t('bAll')}</label>
            <span className="tb-count">{sc.players.length} {t('bPl')} · {balls.length} {t('bBl')} · {sc.steps - 1} {t('bSt')}</span>
          </div>
        )}
        {!preview && pop === 'tools' && toolsPanel}

        {ghost && <div className="tb-ghost" style={{ left: ghost.x, top: ghost.y }}>{token(ghost.team, ghost.l, 34)}</div>}
        <p className="tb-hint bd-hint">{preview ? t('bHintPreview') : t(hintKey)}</p>
        {flash && <div className="bd-flash" role="status">{flash}</div>}
      </div>

      {ask && (
        <div className="overlay">
          <div className="modal" role="alertdialog" aria-modal="true" aria-label={t('leaveT')}>
            <div className="modal-h"><h2>{t('leaveT')}</h2></div>
            <p>{t('leaveText')}</p>
            <div className="row">
              <button type="button" className="btn ghost danger" onClick={leave}>{t('leaveGo')}</button>
              <button type="button" className="btn" autoFocus onClick={() => setAsk(false)}>{t('leaveStay')}</button>
            </div>
          </div>
        </div>
      )}
      {wall && <PaywallModal why="generic" title={t('vPremium')} onClose={() => setWall(false)} />}
      {vid && (
        <div className="tb-rec" role="dialog" aria-modal="true" aria-label={t('vVideo')}>
          <div className="tb-recbox">
            {'f' in vid ? <>
              <b>{t('vRecording')}</b>
              <div className="tb-recbar"><i style={{ width: `${Math.round(vid.f * 100)}%` }} /></div>
              <p className="muted">{t('vKeepOpen')}</p>
              <button type="button" className="btn ghost small" onClick={() => vid.ac.abort()}>{t('cancel')}</button>
            </> : 'file' in vid ? <>
              <b><Ic n="check" /> {t('vDone')}</b>
              <p className="muted">{t('vDoneHint')}</p>
              <div className="tb-recbtns">
                <button type="button" className="btn small" onClick={() => import('./boardVideo').then((v) => v.saveFile(vid.file, fileName() + '.' + vid.ext))}>⬇ {t('vAgain')}</button>
                <button type="button" className="btn ghost small" onClick={() => setVid(null)}>{t('close')}</button>
              </div>
            </> : <>
              <b>{t('vErr')}</b>
              <button type="button" className="btn ghost small" onClick={() => setVid(null)}>{t('close')}</button>
            </>}
          </div>
        </div>
      )}

      <div className="tb-dock">
        {pop && DOCK_POPS.has(pop) && (
          <div className="tb-pop" role="dialog" aria-label={pop}>
            {pop === 'players' && <>
              <div className="tb-pophead"><b>{t('bPlayers')}</b><button type="button" className="tb-x" onClick={() => setPop(null)} aria-label={t('cancel')}>✕</button></div>
              <div className="tb-tools">{PLAYER_TOOLS.map(([team, k]) => (
                <button type="button" key={team} className="tb-tool" aria-pressed={tool === `add:${team}`} onClick={() => pick(`add:${team}`)}><span className="tb-ic">{dot(team)}</span><span>{t(k)}</span></button>
              ))}</div>
              {sizeRow(t('bSize'), sc.ps ?? 1, 0.4, 1.6, (v) => commit({ ...sc, ps: v }))}
            </>}
            {pop === 'kit' && <>
              <div className="tb-pophead"><b>{t('bKit')}</b><button type="button" className="tb-x" onClick={() => setPop(null)} aria-label={t('cancel')}>✕</button></div>
              <div className="tb-kit">
                {kitBtn('add:ball', t('bBall'), ballIc)}
                {KIT.map((k) => kitBtn('add:' + k.key, t(k.label) + (k.col ? ' · ' + t(k.col) : ''), kitIc(k)))}
              </div>
              {kitSizeRow()}
            </>}
            {pop === 'text' && <>
              <div className="tb-pophead"><b>{t('bText')}</b><button type="button" className="tb-x" onClick={() => setPop(null)} aria-label={t('cancel')}>✕</button></div>
              <input id="tb-text" className="tb-text" value={text} onChange={(e) => setText(e.target.value)} placeholder={t('bTextPh')} aria-label={t('bText')} onKeyDown={(e) => { if (e.key === 'Enter') pick('add:text') }} />
              <button type="button" className="btn small" onClick={() => pick('add:text')} disabled={!text.trim()}>{t('bTextPlace')}</button>
            </>}
            {pop === 'field' && <>
              <div className="tb-pophead"><b>{t('bField')}</b><button type="button" className="tb-x" onClick={() => setPop(null)} aria-label={t('cancel')}>✕</button></div>
              <b className="tb-sub">{t('bGround')}</b>
              <div className="tb-grounds">
                {GROUNDS.map(([g, k]) => (
                  <button type="button" key={g} className={'tb-ground tb-ground-' + g} aria-pressed={(sc.bg ?? 'stripe') === g} onClick={() => commit({ ...sc, bg: g === 'stripe' ? undefined : g })}>
                    <i aria-hidden="true" /><span>{t(k)}</span>
                  </button>
                ))}
              </div>
              <div className="tb-fields">
                {FIELDS.map(([f, k]) => (
                  <button type="button" key={f} className="tb-fieldbtn" aria-pressed={fieldNow === f} onClick={() => { setField(f); setPop(null) }}>
                    <svg viewBox={f === 'free' ? '0 0 200 110' : `${viewOf({ field: [['pitch', f]] })[0]} 0 ${viewOf({ field: [['pitch', f]] })[1]} 110`} preserveAspectRatio="xMidYMid meet" aria-hidden="true"><rect x="-60" width="320" height="110" fill="#5F9B3C" />{f !== 'free' && item(['pitch', f], 0, fid + 'net')}</svg>
                    <span>{t(k)}</span>
                  </button>
                ))}
              </div>
            </>}
          </div>
        )}

        <div className="tb-bar bd-bar" role="toolbar" aria-label={t('board')}>
          <div className="tbb-group">
            {bigBtn(t('bModeEdit'), <Ic n="edit" />, () => setPreview(false), { on: !preview })}
            {bigBtn(t('bModeAnim'), <svg viewBox="0 0 24 24" width="24" height="24"><path d="M7 4.5v15l12-7.5z" fill="currentColor" /></svg>, () => { setPop(null); setPreview(true) }, { on: preview, dis: sc.steps < 2, title: sc.steps < 2 ? t('bHintStart') : undefined })}
            {bigBtn(t('bUndoShort'), <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 14L4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" /></svg>, undo, { dis: !hist.length, title: t('bUndo') })}
            {bigBtn(t('bRedoShort'), <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 14l5-5-5-5" /><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" /></svg>, redo, { dis: !fut.length, title: t('bRedo') })}
          </div>
          <div className="tbb-group bd-opt">
            {actBtn('move', t('bMove'), <Ic n="move" />)}
            {bigBtn(t('bLine'), lineIc(line.type + line.end + line.col + line.w), () => { setTool('line'); setPreview(false); setPop('tools') }, { on: isLine })}
            {actBtn('del', t('del'), <Ic n="erase" />)}
          </div>
          <div className="tbb-group">
            {popBtn('players', t('bPlayers'), playersIc, tool.length === 5 && tool.startsWith('add:'))}
            {popBtn('kit', t('bKit'), kitBig, tool.startsWith('add:') && tool.length > 5 && tool !== 'add:text')}
            {popBtn('text', t('bText'), <b className="tbb-T">T</b>, tool === 'add:text')}
            {popBtn('field', t('bField'), fieldIc, false)}
          </div>
          <div className="tbb-group">
            {bigBtn(t('bNew'), <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z" /><path d="M14 3v5h5M12 11v6M9 14h6" /></svg>, newBoard, { cls: 'bd-opt' })}
            {bigBtn(t('save'), <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round"><path d="M4 4h13l3 3v13H4z" /><path d="M8 4v5h8V4M7 20v-6h10v6" /></svg>, save, { cls: 'bd-save' })}
            {bigBtn(t('bShare'), <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M12 15V3M7 8l5-5 5 5" /><path d="M5 12v8h14v-8" /></svg>, shareImage)}
            {bigBtn(t('vVideo'), <span className="bd-vid"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round"><rect x="3" y="6" width="13" height="12" rx="2" /><path d="M16 10.5l5-3v9l-5-3z" /></svg>{!hasPremium(access) && <Ic n="lock" />}</span>, startVideo, { dis: sc.steps < 2, title: sc.steps < 2 ? t('bHintStart') : t('vDownload') })}
          </div>
        </div>
      </div>
    </div>
  )
}

/** Steps after the first need something to move; true when the drawing has at least one move or pass. */
/** true while a phone is held upright: the board then turns its pitch upright to use the screen */
function useUpright() {
  const q = '(orientation: portrait) and (max-width: 699px)'
  const [up, setUp] = useState(() => typeof window !== 'undefined' && matchMedia(q).matches)
  useEffect(() => { const m = matchMedia(q); const on = () => setUp(m.matches); m.addEventListener('change', on); return () => m.removeEventListener('change', on) }, [])
  return up
}

export const hasMoves = (sc: BookScene) => sc.steps > 1 && marks(sc, 0, sc.steps - 1).length > 0
