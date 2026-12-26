/**
 * The phone/browser Back button: it closes the open window (drill card, board, session run)
 * before it leaves a tab, and moves between the tabs the coach opened, instead of leaving the site.
 * Each open layer adds one history entry; Back closes the top layer only.
 */
import { useEffect, useRef } from 'react'
import { TAB_PATH } from './routes'
import type { Tab } from './store'

/** close() answers false when the window stays open (it asks the coach first) */
type Layer = { id: number; close: () => void | boolean }
const stack: Layer[] = []
let seq = 0
let listening = false
/** history.back() calls we made ourselves (a layer closed from a button) */
let selfBack = 0
/** set while the popstate of one of our own history.back() calls is being handled */
let ownPop = false

function listen() {
  if (listening || typeof window === 'undefined') return
  listening = true
  window.addEventListener('popstate', () => {
    if (selfBack > 0) { selfBack--; ownPop = true; setTimeout(() => { ownPop = false }, 0); return }
    const top = stack.pop()
    if (top && top.close() === false) {
      stack.push(top)
      history.pushState({ ...(history.state ?? {}), pfLayer: top.id }, '')
    }
  })
}

/**
 * Close this window with the Back button; call it in any full-screen or modal component.
 * `own` = the window is the page itself (opened by its address): Back then leaves the page as usual.
 */
export function useBackClose(onClose: () => void | boolean, own = false) {
  const ref = useRef(onClose)
  ref.current = onClose
  useEffect(() => {
    if (own) return
    listen()
    const layer: Layer = { id: ++seq, close: () => ref.current() }
    stack.push(layer)
    // a window opened in place of one that has just closed takes over its entry, or Back would do nothing once
    const old = history.state?.pfLayer
    const put = old && !stack.some((l) => l.id === old) ? 'replaceState' : 'pushState'
    history[put]({ ...(history.state ?? {}), pfLayer: layer.id }, '')
    return () => {
      const i = stack.indexOf(layer)
      if (i >= 0) {
        // closed by a button, not by Back: drop our history entry too
        stack.splice(i, 1)
        setTimeout(() => { if (history.state?.pfLayer === layer.id) { selfBack++; history.back() } }, 0)
      }
    }
  }, [])
}

/** Leave a page opened by its address: to the site page the coach came from, else to the home page. */
export function leavePage() {
  if (history.length > 1 && document.referrer.startsWith(location.origin + '/')) history.back()
  else location.assign('/')
}

/** The tab's own address (undefined = keep the current one, e.g. /drills/5 opened from a link). */
const pathOf = (tab: string) => {
  const p = TAB_PATH[tab as Tab]
  return p && location.pathname !== p ? p : undefined
}

/** Tabs: each tab change is a history entry, so Back returns to the previous tab. */
export function useTabHistory<T extends string>(tab: T, setTab: (t: T) => void) {
  const set = useRef(setTab)
  set.current = setTab
  const cur = useRef(tab)
  cur.current = tab
  useEffect(() => {
    listen()
    const on = (e: PopStateEvent) => {
      // a window closed by its own button while it opened another tab (e.g. "new session" → Plan):
      // keep the new tab and give it its history entry instead of going back to the old one
      if (ownPop) { if (e.state?.pfTab !== cur.current) history.pushState({ pfTab: cur.current }, '', pathOf(cur.current)); return }
      const t = e.state?.pfTab as T | undefined
      if (t && !stack.length) set.current(t)
    }
    window.addEventListener('popstate', on)
    // a layer entry left over from before a reload has no window to close any more: make it a tab entry
    if (!history.state?.pfTab || history.state?.pfLayer) {
      const { pfLayer: _gone, ...rest } = (history.state ?? {}) as Record<string, unknown>
      history.replaceState({ ...rest, pfTab: tab }, '')
    }
    return () => window.removeEventListener('popstate', on)
  }, [])
  useEffect(() => {
    if (history.state?.pfTab !== tab && !history.state?.pfLayer) history.pushState({ pfTab: tab }, '', pathOf(tab))
  }, [tab])
}
