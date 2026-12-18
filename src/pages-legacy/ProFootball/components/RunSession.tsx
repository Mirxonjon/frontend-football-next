import { useBackClose } from '../back'
import { useEffect, useRef, useState } from 'react'
import { DrillViews } from './AnimatedPitch'
import { useT, useDrills, PHASE_COLOR } from '../hooks'
import { PHASES, type Phase, type Session } from '../types'

/** Whole seconds left until `endAt` (ms), never negative. */
export const remainingSec = (endAt: number, now: number) => Math.max(0, Math.ceil((endAt - now) / 1000))

/** Full-screen pitch-side mode: one drill at a time with a countdown. */
export function RunSession({ session, onClose }: { session: Session; onClose: () => void }) {
  useBackClose(onClose)
  const { t, L } = useT()
  const drills = useDrills()
  const byId = new Map(drills.map((d) => [d.id, d]))
  const steps = PHASES.flatMap((p) => session.phases[p].map((id) => ({ phase: p as Phase, drill: byId.get(id) }))).filter((s) => s.drill)
  const [i, setI] = useState(0)
  const [left, setLeft] = useState((steps[0]?.drill?.min ?? 0) * 60)
  const [running, setRunning] = useState(false)
  const [finished, setFinished] = useState(false)
  const endAt = useRef(0)

  useEffect(() => {
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } }
    let lock: { release: () => Promise<void> } | null = null, alive = true
    const get = () => nav.wakeLock?.request('screen').then((l) => { if (alive) lock = l; else l.release().catch(() => {}) }).catch(() => {}) // a lock that resolves after unmount is released at once
    const onVis = () => { if (document.visibilityState === 'visible') get() } // the browser drops the lock whenever the page is hidden
    get(); document.addEventListener('visibilitychange', onVis)
    return () => { alive = false; document.removeEventListener('visibilitychange', onVis); lock?.release().catch(() => {}) }
  }, [])

  // count down against a wall-clock deadline so throttled or late ticks don't drift
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setLeft(remainingSec(endAt.current, Date.now())), 250)
    return () => clearInterval(id)
  }, [running])

  // side effects live here, not in the state updater (StrictMode runs updaters twice)
  useEffect(() => {
    if (!running || left > 0) return
    setRunning(false); try { navigator.vibrate?.([300, 150, 300]) } catch { /* no vibration */ }
  }, [running, left])

  const toggle = () => { if (!running) endAt.current = Date.now() + left * 1000; setRunning(!running) } // pause keeps `left`; resume sets a fresh deadline from it

  const go = (n: number) => {
    if (n >= steps.length) { setFinished(true); setRunning(false); return }
    if (n < 0) return
    setI(n); setLeft((steps[n].drill?.min ?? 0) * 60); setRunning(false)
  }

  const step = steps[i]
  const mm = String(Math.floor(left / 60)).padStart(2, '0'), ss = String(left % 60).padStart(2, '0')

  return (
    <div className="run">
      <div className="run-top">
        <button className="btn ghost small light" onClick={onClose}>← {t('back')}</button>
        <span>{session.goal}</span>
      </div>
      {finished || !step ? (
        <div className="run-done"><h1>{t('done')}</h1><button className="btn" onClick={onClose}>{t('close')}</button></div>
      ) : (
        <div className="run-body">
          <div className="run-meta">
            <span className="chip" style={{ background: PHASE_COLOR[step.phase], color: '#fff' }}>{t(step.phase)}</span>
            <span>{i + 1} / {steps.length} {t('drillOf')}</span>
          </div>
          <h1>{L(step.drill!.name)}</h1>
          <div className="run-grid">
            <div className="run-pitch run-views"><DrillViews id={step.drill!.id} type={step.drill!.dia} /></div>
            <div className="run-side">
              <div className={'clock' + (left === 0 ? ' zero' : '')} aria-live="polite">{mm}:{ss}</div>
              <button className="btn big" onClick={toggle}>{running ? t('pause') : left === (step.drill!.min * 60) ? '▶ ' + t('startTimer') : t('resume')}</button>
              {step.drill!.points && <ul className="points">{step.drill!.points.map((p, k) => <li key={k}>{L(p)}</li>)}</ul>}
            </div>
          </div>
          <div className="run-nav">
            <button className="btn ghost light" onClick={() => go(i - 1)} disabled={i === 0}>‹ {t('prev')}</button>
            <button className="btn ghost light" onClick={() => go(i + 1)}>{i === steps.length - 1 ? t('finish') : t('next') + ' ›'}</button>
          </div>
        </div>
      )}
    </div>
  )
}
