import type { BookScene } from './book/scene'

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
