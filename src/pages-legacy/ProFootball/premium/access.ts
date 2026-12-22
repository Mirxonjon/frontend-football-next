/*
 * Who may open what — decided by the Coach Hub server.
 *  - premium: an active Coach Hub subscription, admin, or a seat in a subscriber's academy
 *    (GET /me/academy/status → hasAccess), with the plan and end date from GET /subscriptions/me;
 *  - locked items: the content API marks every drill / ready plan / season programme the coach may
 *    not open (content.ts passes them here through setLocks), so the lock cannot be bypassed in the
 *    browser: a locked drill never arrives with its details.
 * Payments, trials and prices live on the Coach Hub /plans page.
 */
import { useSyncExternalStore } from 'react'
import FT_API from '@/api/api'
import { tokens } from '@/api/tokens'

export type FreeKind = 'drill' | 'plan' | 'season'

export interface Access {
  /** signed in to Coach Hub */
  signedIn: boolean
  premium: boolean
  /** premium end (ISO), null = unknown / without end */
  until: string | null
  /** the Coach Hub plan name, by language */
  plan: { uz: string; ru: string } | null
  /** own subscription (may share it with an academy), not a seat in someone else's */
  owner: boolean
  /** the server answered at least once */
  checked: boolean
}

let access: Access = { signedIn: !!tokens.access, premium: false, until: null, plan: null, owner: false, checked: false }
const locks: Record<FreeKind, Set<string>> = { drill: new Set(), plan: new Set(), season: new Set() }

const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
export const subscribeAccess = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
export const getAccess = () => access
export const useAccess = () => useSyncExternalStore(subscribeAccess, getAccess, getAccess)

export const hasPremium = (a: Access = access) => a.premium

/** Is this item closed for the coach? The coach's own drills never are. */
export const isLocked = (kind: FreeKind, id: string, _a: Access = access) => locks[kind].has(id)

/** content.ts reports the server's locks after every load. */
export function setLocks(kind: FreeKind, ids: Set<string>) { locks[kind] = ids }

let running: Promise<boolean> | null = null
/** Ask the server again (start, coming back to the app, after checkout). True when it answered: the session is then fresh. */
export function refreshAccess(): Promise<boolean> {
  if (running) return running
  if (!tokens.access) {
    access = { signedIn: false, premium: false, until: null, plan: null, owner: false, checked: true }
    emit()
    return Promise.resolve(true)
  }
  running = Promise.all([FT_API.get('me/academy/status'), FT_API.get('subscriptions/me')])
    .then(([st, subs]) => {
      const own = subs.data.data?.active?.[0]
      access = {
        signedIn: true,
        premium: !!st.data.data?.hasAccess,
        until: own?.endDate ?? null,
        plan: own?.subscriptionsPlan ? { uz: own.subscriptionsPlan.titleUz, ru: own.subscriptionsPlan.titleRu } : null,
        owner: !!own,
        checked: true,
      }
      emit()
      return true
    })
    .catch(() => false /* offline: keep what we had */)
    .finally(() => { running = null })
  return running
}

export function initAccess() {
  refreshAccess()
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refreshAccess() })
  window.addEventListener('online', () => refreshAccess())
  // premium that ends while the app is open
  setInterval(() => { if (access.until && Date.parse(access.until) < Date.now()) refreshAccess() }, 10 * 60_000)
}

/** Academy owner: the coaches the subscription covers (Coach Hub /me/academy/members). */
export async function academyMembers(): Promise<string[] | null> {
  try {
    const r = await FT_API.get('me/academy/members')
    return (r.data.data as { email: string }[]).map((m) => m.email)
  } catch { return null }
}
export async function setAcademyMembers(emails: string[]): Promise<'ok' | 'error'> {
  try { await FT_API.put('me/academy/members', { emails }); return 'ok' } catch { return 'error' }
}
