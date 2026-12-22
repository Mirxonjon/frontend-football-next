'use client'
/*
 * Client-only entry of the Murabbiy module (Pro Football). The (murabbiy) root layout renders it
 * on every module address; the app itself picks the tab from the address.
 */
import { useEffect, useState, type ComponentType } from 'react'
import { initKV, kvFlush } from './kv'

export default function PFRoot() {
  const [App, setApp] = useState<ComponentType | null>(null)
  useEffect(() => {
    let alive = true
    // read the device storage into memory first, then load the app modules (they read it on load)
    initKV()
      .catch(() => { /* kv falls back to localStorage on its own */ })
      .then(() => import('./telegram').then((m) => m.initTelegram()))
      // a coach's link opened by a parent shows the parent's page: no coach app, no account
      .then(async () => ((await import('./telegram')).parentCode() !== null
        ? (await import('./components/ParentPage')).default
        : (await import('./boot')).start()))
      .then((A) => { if (alive) setApp(() => A) })
    // phones may kill a hidden page: write queued saves to the device now
    const onHide = () => { if (document.visibilityState === 'hidden') void kvFlush() }
    document.addEventListener('visibilitychange', onHide)
    return () => { alive = false; document.removeEventListener('visibilitychange', onHide) }
  }, [])
  return App ? <App /> : <div className="pf-boot" aria-busy="true" />
}
