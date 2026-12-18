/*
 * Each tab has its own Coach Hub address, so a tab can be bookmarked, shared and found by search.
 * Moving between tabs changes the address without reloading (back.ts); opening an address starts
 * the app on that tab.
 */
import type { Tab } from './store'

export const TAB_PATH: Record<Tab, string> = {
  home: '/murabbiy',
  plan: '/sessions',
  drills: '/drills',
  know: '/murabbiy/bilim',
  team: '/teams',
  cal: '/season-plan',
  me: '/murabbiy/profil',
}

/** The tab an address opens, plus what it asks the app to open on top (board, account window). */
export function tabOfPath(path: string): { tab: Tab; intent?: 'board' | 'account' } | null {
  const p = path.replace(/\/+$/, '') || '/'
  if (p === '/tactic-board') return { tab: 'drills', intent: 'board' }
  if (p === '/academy') return { tab: 'me', intent: 'account' }
  if (/^\/drills\/\d+$/.test(p)) return { tab: 'drills' }
  const hit = (Object.entries(TAB_PATH) as [Tab, string][]).find(([, v]) => v === p)
  return hit ? { tab: hit[0] } : null
}
