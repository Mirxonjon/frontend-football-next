import type { BookScene } from './book/scene'
import { uid } from './dates'
import { update } from './store'
import type { Drill } from './types'

/** A drawing made without an account waits here (this browser tab only) while the coach signs in. */
const KEY = 'pf-board-draft'
export interface Draft { scene: BookScene; name: string }

export function keepDraft(d: Draft) {
  try { sessionStorage.setItem(KEY, JSON.stringify(d)) } catch { /* storage unavailable */ }
}
/** Read once: the board that opens takes it. */
export function takeDraft(): Draft | null {
  try {
    const s = sessionStorage.getItem(KEY)
    sessionStorage.removeItem(KEY)
    return s ? (JSON.parse(s) as Draft) : null
  } catch { return null }
}
/** A new drawing goes to the coach's animations. Not signed in: the sign-in window opens and the drawing waits here. */
export function saveNewBoard(scene: BookScene, name: string, ages?: string) {
  const d: Drill = { id: uid(), cat: 'tact', dia: 'smallgame', age: ages || 'U8–U17', min: 10, name: { uz: name, ru: name }, desc: { uz: '', ru: '' }, equip: { uz: '—', ru: '—' }, points: [], custom: true, scene }
  if (!update((x) => ({ ...x, customDrills: [d, ...x.customDrills] }))) keepDraft({ scene, name })
}
