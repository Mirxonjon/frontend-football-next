/*
 * Starts the app proper. PFRoot loads this module only after the device storage is read
 * (kv.ts), because the app modules read their records when they load.
 */
import App from './App'
import { initSync } from './sync'
import { initContent } from './content'
import { initAccess } from './premium/access'
import { setIntent, setPrefs } from './store'
import { initOffline } from './offline'
import { tabOfPath } from './routes'
import { startTelegram } from './telegram'
import { initCoachTelegram } from './coachTelegram'

let started = false
export function start() {
  if (!started) {
    started = true
    // the site language picks the app language (PF has UZ and RU; EN shows UZ)
    let site: string | null = null
    try { site = localStorage.getItem('lang') } catch { /* storage unavailable */ }
    setPrefs({ lang: site === 'ru' ? 'ru' : 'uz' })
    // the address picks the tab (and the board / account window for /tactic-board, /academy)
    const r = tabOfPath(location.pathname)
    if (r) { setPrefs({ tab: r.tab, cab: false }); if (r.intent) setIntent(r.intent) }
    initOffline()
    initAccess()
    initSync()
    initContent()
    startTelegram()
    initCoachTelegram()
  }
  return App
}
