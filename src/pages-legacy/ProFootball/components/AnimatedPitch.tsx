import { Component, Suspense, lazy, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { gsap } from 'gsap'
import type { Diagram } from '../types'
import { Field, Pitch } from './Pitch'
import { SCENES, frame } from '../scenes'
import { sceneOf } from '../scene-of'
import { ballAt, bookSteps, route, tracks, type BookScene } from '../book/scene'
import { narrate } from '../book/narrate'
import { BookFrame, BookStatic } from './BookPitch'
import { useT } from '../hooks'
import { Boundary } from './Boundary'
import { useContent } from '../content'
import { LockedPitch } from '../premium/Locked'

const reduceMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Static diagram for a drill: the book drawing when we have it, else the generic one. */
export function DrillPitch({ id, type, maxHeight }: { id?: string; type: Diagram; maxHeight?: number }) {
  const c = useContent()
  if (id && c.locked(id)) return <LockedPitch maxHeight={maxHeight} />
  const book = sceneOf(id)
  const plain = <Pitch type={type} maxHeight={maxHeight} />
  return book ? <Boundary key={id} fallback={plain}><BookStatic scene={book} maxHeight={maxHeight} /></Boundary> : plain
}

// ---------- timeline of a book animation (seconds) ----------
// Each step: its arrows appear first (pre), then the players and the ball move (move), then a short hold (HOLD).
// Steps differ: a long run or a long pass gets more time to move (so it is not rushed), and a step
// where many players or several balls move gets longer to read its arrows first.
const START = 1.2, PRE = 1.0, HOLD = 0.7, END = 3.0

const len2 = (pts: number[][]) => { let l = 0; for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return l }

/** How busy step k is: the longest run or pass (pitch units), how many players and balls move. */
function load(sc: BookScene, k: number) {
  let far = 0, movers = 0, balls = 0
  for (const p of sc.players) {
    const L = len2(route(sc, p, k))
    if (L > 1.5 && !p.quiet) movers++
    far = Math.max(far, L)
  }
  for (const tr of tracks(sc)) {
    const a = tr[k], b = tr[Math.min(k + 1, sc.steps - 1)]
    if (a === b) continue
    const pa = ballAt(sc, tr, k), pb = ballAt(sc, tr, k + 1)
    if (pa && pb) { balls++; far = Math.max(far, Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) / 1.6) }
  }
  return { far, movers, balls }
}

export function timing(sc: BookScene, slow: boolean, clean = false) {
  const base = Math.max(2.0, (sc.speed ?? 1.15) * 1.8)
  const moves = sc.steps - 1
  const pres: number[] = [], movs: number[] = [], starts: number[] = [], flow: number[] = []
  let t = START
  for (let k = 0; k < moves; k++) {
    const { far, movers, balls } = load(sc, k)
    // ~45 units (a third of the pitch length) fits the normal time; longer runs get up to 2.2× more
    // a step where everyone freezes (a coach's signal) is a short pause, not a long empty wait
    const still = far < 1.5 && balls === 0
    const mv = base * (still ? 0.55 : Math.min(2.2, Math.max(1, far / 45))) * (slow ? 1.8 : 1)
    // with arrows the coach first reads them, then the step plays and holds.
    // The clean view flows like a real game: no pauses, each step's time is one continuous move
    // (players running on keep their speed into the next step, see frameAt's flow).
    const pr = clean ? 0 : PRE * (1 + Math.min(0.7, Math.max(0, movers - 3) * 0.1 + Math.max(0, balls - 1) * 0.25)) * (slow ? 1.4 : 1)
    const hold = clean ? FLOW_HOLD : HOLD
    starts.push(t); pres.push(pr); movs.push(clean ? mv + hold : mv); flow.push(mv + hold)
    t += pr + mv + hold
  }
  return { pres, movs, starts, moves, flow: clean ? flow : undefined, total: t + END }
}
const FLOW_HOLD = 0.3

/** Where the animation is at second s: frame time t, the current step and how visible its arrows are. */
export function at(sc: BookScene, s: number, slow: boolean, clean = false) {
  const { pres, movs, starts, moves } = timing(sc, slow, clean)
  const hold = clean ? 0 : HOLD
  if (s < START) return { t: 0, step: 0, op: 0, k: -1 }
  let k = 0
  while (k < moves && s >= starts[k] + pres[k] + movs[k] + hold) k++
  if (k >= moves) return { t: moves, step: moves, op: 0, k: moves }
  const r = s - starts[k], pre = pres[k], move = movs[k]
  if (r < pre) return { t: k, step: k, op: r / pre, k }
  if (r < pre + move) return { t: k + (r - pre) / move, step: k, op: 1, k }
  return { t: k + 1, step: k, op: 1, k }
}

const Pitch3D = lazy(() => import('./Pitch3D'))

/** If the 3D view cannot start (no WebGL, old browser, a failed download), the flat animation plays instead. */
class Fallback3D extends Component<{ flat: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(e: unknown) { console.warn('3D view failed, showing 2D', e) }
  render() { return this.state.failed ? this.props.flat : this.props.children }
}
const hasWebGL = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false } }
/** The 3D view is not finished (waiting for better motion data): hidden unless switched on by hand with localStorage pf-3d-preview = 1. */
const SHOW_3D = (() => { try { return localStorage.getItem('pf-3d-preview') === '1' } catch { return false } })()
const read3d = () => { try { return SHOW_3D && localStorage.getItem('pf-anim-3d') === '1' } catch { return false } }

/** The book animation: step by step, with the arrows of each step shown before it plays. */
export function BookPlayer({ scene, autoPlay, maxHeight, fit, rot }: { scene: BookScene; autoPlay: boolean; maxHeight?: number; fit?: boolean; /** upright pitch (the board on a phone held upright) */ rot?: boolean }) {
  const { t: tr, lang } = useT()
  const story = narrate(scene, lang)
  const [playing, setPlaying] = useState(autoPlay && !reduceMotion())
  const [slow, setSlow] = useState(false)
  // arrows are off by default: the drill plays like on a real pitch; the coach can turn them on (remembered)
  const [arrows, setArrows] = useState(() => { try { return localStorage.getItem('pf-anim-arrows') === '1' } catch { return false } })
  const [three, setThree] = useState(() => read3d() && hasWebGL())
  // the 3D view has no arrows: it always plays the flowing clean timeline
  const clean = !arrows || three
  const [s, setS] = useState(0)
  const sRef = useRef(0)
  const { pres, movs, starts, moves, total, flow } = useMemo(() => timing(scene, false, clean), [scene, clean])

  useEffect(() => { sRef.current = 0; setS(0) }, [scene])

  // GSAP drives the playhead: one linear tween over the whole timeline, looped; ½× is its timeScale,
  // so slowing down keeps the same moment on screen and every motion stays in proportion
  const tw = useRef<gsap.core.Tween | null>(null)
  useEffect(() => {
    const o = { s: 0 }
    const t = gsap.fromTo(o, { s: 0 }, {
      s: total, duration: total, ease: 'none', repeat: -1, paused: true,
      onUpdate: () => { sRef.current = o.s; setS(o.s) },
    })
    t.progress(Math.min(0.9999, sRef.current / total), true)
    tw.current = t
    return () => { t.kill(); tw.current = null }
  }, [scene, total])
  useEffect(() => {
    const t = tw.current
    if (!t) return
    t.timeScale(slow ? 0.55 : 1)
    if (playing) t.play(); else t.pause()
  }, [playing, slow, scene, total])

  const go = (v: number, tot = total) => { sRef.current = v; setS(v); if (tot === total) tw.current?.progress(Math.min(0.9999, v / total), true) }
  const pos = at(scene, s, false, clean)
  // jump to the end of a step (paused): the move is done and its arrows stay visible
  const toStep = (k: number) => { setPlaying(false); go(k < 0 ? 0 : starts[k] + pres[k] + movs[k] - (clean ? 0.01 : -0.01)) }
  const shown = pos.k < 0 ? 0 : Math.min(pos.k + 1, moves)
  // steps already completed
  const done = pos.k < 0 ? 0 : pos.k >= moves ? moves : pos.t >= pos.k + 1 - (clean ? 0.02 : 0) ? pos.k + 1 : pos.k

  const flat = fit
    ? <div className="apitch-fit"><BookFrame scene={scene} t={pos.t} step={pos.step} stepOpacity={pos.op} clean={clean} flow={flow} rot={rot} /></div>
    : <BookFrame scene={scene} t={pos.t} step={pos.step} stepOpacity={pos.op} maxHeight={maxHeight} clean={clean} flow={flow} />
  return (
    <div className="apitch">
      {three
        ? <Fallback3D flat={flat}><Suspense fallback={flat}><Pitch3D scene={scene} t={pos.t} flow={flow} maxHeight={maxHeight} /></Suspense></Fallback3D>
        : flat}
      <div className="apitch-step" aria-live="polite">
        {pos.k < 0 ? tr('ready') : pos.k >= moves ? tr('finalPos') : `${tr('stepN')} ${shown} / ${moves}${pos.k >= bookSteps(scene) - 1 ? ' · ' + tr('cont') : ''}`}
      </div>
      <div className="apitch-cap" aria-live="polite">
        {pos.k < 0 || pos.k >= moves
          ? <span className="muted">{pos.k < 0 ? tr('ready') : tr('finalPos')}</span>
          : <><b>{pos.k + 1}.</b> {(story[pos.k] ?? []).join(' ') || '—'}</>}
      </div>
      <div className="apitch-bar"><i style={{ width: `${Math.min(100, (s / total) * 100)}%` }} /></div>
      <div className="apitch-ctl">
        <button type="button" onClick={() => toStep(done - 2)} aria-label={tr('prevStep')} disabled={pos.k < 0}>⏮</button>
        <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? tr('pause') : tr('play')}>{playing ? '❚❚' : '▶'}</button>
        <button type="button" onClick={() => toStep(Math.min(done, moves - 1))} aria-label={tr('nextStep')} disabled={done >= moves}>⏭</button>
        <button type="button" onClick={() => { go(0); setPlaying(true) }} aria-label={tr('replay')}>↺</button>
        <button type="button" aria-pressed={slow} onClick={() => setSlow(!slow)} aria-label={tr('slow')}>½×</button>
        {!three && <button type="button" aria-pressed={arrows} title={tr('arrows')} aria-label={tr('arrows')} onClick={() => {
          const f = s / total, v = !arrows
          const tot = timing(scene, false, !v).total
          setArrows(v); go(f * tot, tot)
          try { localStorage.setItem('pf-anim-arrows', v ? '1' : '0') } catch { /* private mode */ }
        }}>↗</button>}
        {SHOW_3D && <button type="button" aria-pressed={three} title={tr('view3d')} aria-label={tr('view3d')} onClick={() => {
          const v = !three, f = s / total
          const tot = timing(scene, false, v || !arrows).total
          setThree(v); go(f * tot, tot)
          try { localStorage.setItem('pf-anim-3d', v ? '1' : '0') } catch { /* private mode */ }
        }}>3D</button>}
      </div>
    </div>
  )
}

/**
 * Drill diagram that plays the drill: players run and the ball moves.
 * Stopped at the start it shows the static diagram with arrows.
 */
export function AnimatedPitch({ id, type, autoPlay = true, maxHeight }: { id?: string; type: Diagram; autoPlay?: boolean; maxHeight?: number }) {
  const c = useContent()
  if (id && c.locked(id)) return <LockedPitch maxHeight={maxHeight} />
  const book = sceneOf(id)
  const plain = <GenericPlayer type={type} autoPlay={autoPlay} maxHeight={maxHeight} />
  return book ? <Boundary key={id} fallback={plain}><BookPlayer scene={book} autoPlay={autoPlay} maxHeight={maxHeight} /></Boundary> : plain
}

type View = 'anim' | 'dia' | 'both'
const VIEW_KEY = 'pf-drill-view'
const readView = (): View => { try { const v = localStorage.getItem(VIEW_KEY); return v === 'anim' || v === 'dia' || v === 'both' ? v : 'both' } catch { return 'both' } }

/** Animation and the book drawing side by side (or one of them): the coach chooses. */
export function DrillViews({ id, type, maxHeight }: { id?: string; type: Diagram; maxHeight?: number }) {
  const { t } = useT()
  const [view, setView] = useState<View>(readView)
  const pick = (v: View) => { setView(v); try { localStorage.setItem(VIEW_KEY, v) } catch { /* private mode */ } }
  return (
    <div className={'views views-' + view}>
      <div className="seg" role="tablist">
        {(['anim', 'dia', 'both'] as const).map((v) => (
          <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => pick(v)}>{t(v === 'anim' ? 'vAnim' : v === 'dia' ? 'vDia' : 'vBoth')}</button>
        ))}
      </div>
      <div className="views-grid">
        {view !== 'dia' && <figure className="view-anim"><AnimatedPitch id={id} type={type} maxHeight={maxHeight} />{view === 'both' && <figcaption>{t('vAnim')}</figcaption>}</figure>}
        {view !== 'anim' && <figure className="view-dia"><DrillPitch id={id} type={type} maxHeight={maxHeight} />{view === 'both' && <figcaption>{t('vDia')}</figcaption>}</figure>}
      </div>
    </div>
  )
}

/** Animation of the generic (non-book) diagrams. */
function GenericPlayer({ type, autoPlay, maxHeight }: { type: Diagram; autoPlay: boolean; maxHeight?: number }) {
  const { t: tr } = useT()
  const scene = SCENES[type]
  const steps = scene?.steps ?? 1
  const speed = (scene?.speed ?? 1.1) * 1.6
  const markerId = 'am' + useId().replace(/:/g, '')
  const [playing, setPlaying] = useState(autoPlay && !reduceMotion())
  const [time, setTime] = useState(0)
  const [slow, setSlow] = useState(false)
  const timeRef = useRef(0)

  useEffect(() => { timeRef.current = 0; setTime(0) }, [type])

  useEffect(() => {
    if (!playing || !scene) return
    let raf = 0, last = performance.now()
    const per = speed * (slow ? 2 : 1)
    const end = steps - 1 + 1.6
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      let next = timeRef.current + dt / per
      if (next > end) next = 0
      timeRef.current = next
      setTime(next)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, scene, slow, speed, steps])

  if (!scene) return <Pitch type={type} maxHeight={maxHeight} />
  const atStart = !playing && time === 0
  const f = frame(scene, time)
  return (
    <div className="apitch">
      {atStart ? <Pitch type={type} maxHeight={maxHeight} /> : (
        <Field markerId={markerId} maxHeight={maxHeight}>
          {scene.field()}
          {f.trail && <line x1={f.trail.from[0]} y1={f.trail.from[1]} x2={f.trail.to[0]} y2={f.trail.to[1]} stroke="#fff" strokeOpacity={0.55} strokeWidth={1.4} strokeDasharray="3 3" />}
          {f.actors.map((a) => <circle key={a.id} cx={a.at[0]} cy={a.at[1]} r={5} fill={a.color} stroke="#fff" strokeWidth={1.5} />)}
          {f.ball && <circle cx={f.ball[0]} cy={f.ball[1]} r={3} fill="#fff" stroke="#16231C" strokeWidth={1} />}
        </Field>
      )}
      <div className="apitch-ctl">
        <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? tr('pause') : tr('play')}>{playing ? '❚❚' : '▶'}</button>
        <button type="button" onClick={() => { timeRef.current = 0; setTime(0); setPlaying(true) }} aria-label={tr('replay')}>↺</button>
        <button type="button" aria-pressed={slow} onClick={() => setSlow(!slow)} aria-label={tr('slow')}>½×</button>
      </div>
    </div>
  )
}
