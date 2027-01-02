'use client'
/*
 * Client-only entry of the Murabbiy module (Pro Football). The (murabbiy) root layout renders it
 * on every module address; the app itself picks the tab from the address.
 */
import { Component, useEffect, useState, type ComponentType, type ReactNode } from 'react'
import { initKV, kvFlush } from './kv'
import { tr } from './i18n'

/** One broken record must not leave the coach with an empty white page. */
class Crash extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  render() {
    if (!this.state.broken) return this.props.children
    let l: 'uz' | 'ru' = 'uz'
    try { if (localStorage.getItem('lang') === 'ru') l = 'ru' } catch { /* storage unavailable */ }
    return (
      <div className="wrap" role="alert" style={{ padding: '15vh 20px', textAlign: 'center' }}>
        <h1>{tr(l, 'crashT')}</h1>
        <p className="sub">{tr(l, 'crashText')}</p>
        <button className="btn" onClick={() => location.reload()}>{tr(l, 'crashBtn')}</button>
      </div>
    )
  }
}

export default function PFRoot() {
  const [App, setApp] = useState<ComponentType | null>(null)
  useEffect(() => {
    let alive = true
    // read the device storage into memory first, then load the app modules (they read it on load)
    // a start that fails (storage not answering, a file that did not arrive) goes to the guard in the page: reload once, then a message
    const guard = (window as { __pfBoot?: { ok(): void; fail(): void } }).__pfBoot
    initKV()
      .then(() => import('./telegram').then((m) => m.initTelegram()))
      // a coach's link opened by a parent shows the parent's page: no coach app, no account
      .then(async () => {
        const tg = await import('./telegram')
        if (tg.parentCode() !== null) return (await import('./components/ParentPage')).default
        if (tg.botPage() !== null) return (await import('./components/TelegramPage')).default
        return (await import('./boot')).start()
      })
      .then((A) => { guard?.ok(); if (alive) setApp(() => A) })
      .catch(() => guard?.fail())
    // phones may kill a hidden page: write queued saves to the device now
    const onHide = () => { if (document.visibilityState === 'hidden') void kvFlush() }
    document.addEventListener('visibilitychange', onHide)
    return () => { alive = false; document.removeEventListener('visibilitychange', onHide) }
  }, [])
  return App ? <Crash><App /></Crash> : <div className="pf-boot" aria-busy="true" />
}
