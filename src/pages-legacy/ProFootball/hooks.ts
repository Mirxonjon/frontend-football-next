import { useEffect } from 'react'
import { usePrefs, useData } from './store'
import { dict, tr, type Key } from './i18n'
import { useContent } from './content'
import type { Drill, Phase, Session, Text } from './types'
import { PHASES } from './types'

export function useT() {
  const { lang } = usePrefs()
  return {
    lang,
    t: (k: Key) => tr(lang, k),
    L: (x: Text) => x?.[lang] || x?.uz || '',
    days: dict[lang].days,
    months: dict[lang].months,
  }
}

export function useDrills(): Drill[] {
  const data = useData()
  const { drills } = useContent()
  return [...data.customDrills, ...drills]
}

export function sessionMinutes(s: Session, drills: Drill[]) {
  const byId = new Map(drills.map((d) => [d.id, d]))
  return PHASES.reduce((a, p) => a + s.phases[p].reduce((b, id) => b + (byId.get(id)?.min ?? 0), 0), 0)
}

export const PHASE_COLOR: Record<Phase, string> = { warm: 'var(--cone)', main: 'var(--pitch)', cool: 'var(--blue)' }

/** Keeps the phone's screen on while `on` (pitch-side screens). */
export function useWakeLock(on = true) {
  useEffect(() => {
    if (!on) return
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } }
    let lock: { release: () => Promise<void> } | null = null, alive = true
    const get = () => nav.wakeLock?.request('screen').then((l) => { if (alive) lock = l; else l.release().catch(() => {}) }).catch(() => {}) // a lock that resolves after unmount is released at once
    const onVis = () => { if (document.visibilityState === 'visible') get() } // the browser drops the lock whenever the page is hidden
    get(); document.addEventListener('visibilitychange', onVis)
    return () => { alive = false; document.removeEventListener('visibilitychange', onVis); lock?.release().catch(() => {}) }
  }, [on])
}
