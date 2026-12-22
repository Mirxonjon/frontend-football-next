/*
 * Offline copy of the coach app (Murabbiy), so a match or a session can be reopened on a pitch without signal.
 * Only two things are handled: the app's own pages (network first, the stored copy when there is no answer) and
 * hashed build files (never change, so the stored copy is used). API answers and all other pages are left alone;
 * the coach's data lives in IndexedDB (kv.ts).
 */
const CACHE = 'pf-app-v1'
const PAGES = ['/murabbiy', '/sessions', '/drills', '/murabbiy/bilim', '/teams', '/season-plan', '/murabbiy/profil', '/tactic-board', '/academy']
const MAX = 400 // files of older builds are dropped above this
const WAIT = 4000 // a weak signal: do not keep the coach waiting longer than this when there is a copy

const isPage = (url) => PAGES.includes(url.pathname.replace(/\/+$/, ''))
const isFile = (url) => url.pathname.startsWith('/_next/static/')

async function keep(key, res) {
  if (!res.ok || res.redirected) return
  const c = await caches.open(CACHE)
  await c.put(key, res)
  const keys = await c.keys()
  await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX)).map((k) => c.delete(k)))
}

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('pf-app-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
})

// the page that installed the worker was loaded before it: it sends the list of what it uses
self.addEventListener('message', (e) => {
  if (!Array.isArray(e.data?.keep)) return
  e.waitUntil(Promise.all(e.data.keep.map(async (u) => {
    const url = new URL(u, self.location.origin)
    if (url.origin !== self.location.origin || !(isPage(url) || isFile(url))) return
    if (isFile(url) && (await caches.match(url.href))) return
    await fetch(url.pathname + (isFile(url) ? url.search : '')).then((r) => keep(isFile(url) ? url.href : url.pathname, r)).catch(() => {})
  })))
})

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return
  if (isFile(url)) {
    e.respondWith(caches.match(url.href).then((hit) => hit ?? fetch(e.request).then((r) => { e.waitUntil(keep(url.href, r.clone())); return r })))
  } else if (e.request.mode === 'navigate' && isPage(url)) {
    const key = url.pathname.replace(/\/+$/, '')
    const net = fetch(e.request).then((r) => { e.waitUntil(keep(key, r.clone())); return r })
    e.respondWith((async () => {
      const hit = await caches.match(key)
      if (!hit) return net
      const late = new Promise((ok) => setTimeout(ok, WAIT, hit))
      return Promise.race([net.catch(() => hit), late])
    })())
  }
})
