/*
 * The Murabbiy module inside Telegram, as the Mini App of the Pro Football bot.
 * - Telegram's script loads only when Telegram opened the page, so the website stays as fast as before.
 * - Sign-in with the Telegram account: POST /auth/telegram with Telegram's signed initData (the server checks it
 *   with the bot token). A coach who signs in with email inside Telegram is asked to link that account.
 * - Downloads do not work inside Telegram: PDFs, pictures and videos go to the coach's chat with the bot.
 */
import { useSyncExternalStore } from 'react'
import FT_API from '@/api/api'
import { tokens } from '@/api/tokens'
import { WELCOME_KEY } from '@/lib/nextPath'
import { saveLang } from '@/store/slice/lang'
import { TG_SCRIPT } from './early'
import { tr } from './i18n'
import { getPrefs } from './store'

const API = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4021/v1/').replace(/\/+$/, '')

interface TgWebApp {
  initData: string
  initDataUnsafe: { start_param?: string; user?: { id: number; first_name?: string; last_name?: string; username?: string; language_code?: string; allows_write_to_pm?: boolean } }
  ready(): void
  expand(): void
  setHeaderColor?(c: string): void
  disableVerticalSwipes?(): void
  isVersionAtLeast(v: string): boolean
  showAlert(msg: string, cb?: () => void): void
  showConfirm(msg: string, cb: (ok: boolean) => void): void
  requestWriteAccess?(cb: (ok: boolean) => void): void
  HapticFeedback?: { notificationOccurred(t: 'success' | 'error' | 'warning'): void }
}
declare global { interface Window { Telegram?: { WebApp?: TgWebApp } } }

/** Telegram opens the Mini App with #tgWebAppData=… in the address (kept in sessionStorage on reload). */
function openedByTelegram(): boolean {
  if (/[#&]tgWebApp(Data|Version|Platform)=/.test(location.hash)) return true
  try { return /tgWebAppData/.test(sessionStorage.getItem('__telegram__initParams') || '') } catch { return false }
}

let app: TgWebApp | null = null
/** True only inside Telegram with signed data (a plain browser never gets this). */
export const inTelegram = () => !!app?.initData
export const useInTelegram = () => useSyncExternalStore(subscribe, inTelegram, () => false)

/** A parent's or the bot's own page was asked for: nothing else may open in its place. */
function ownPageAsked(): boolean {
  let kept = ''
  try { kept = sessionStorage.getItem('__telegram__initParams') || '' } catch { /* storage unavailable */ }
  return /[?&]tg=stop/.test(location.search) || /start_param(=|%3D)(parent|p_|c_)/i.test(location.hash + kept)
}

/**
 * Load Telegram's script when Telegram opened the page; call before the app starts. A slow script does not hold
 * the app for long: the app opens, and the sign-in follows when the script arrives.
 */
export async function initTelegram(): Promise<void> {
  if (typeof window === 'undefined' || !openedByTelegram()) return
  let late = false
  await new Promise<void>((ok) => {
    const s = document.createElement('script')
    s.src = TG_SCRIPT
    s.onload = () => { if (late) { setUp(); subs.forEach((f) => f()); startTelegram() } ok() }
    s.onerror = () => ok()
    document.head.appendChild(s)
    setTimeout(() => { late = true; ok() }, ownPageAsked() ? 15000 : 3000)
  })
  if (!late) setUp()
}

function setUp() {
  const w = window.Telegram?.WebApp
  if (!w?.initData) return
  app = w
  if (/tgWebApp/.test(location.hash)) { try { history.replaceState(history.state, '', location.pathname + location.search) } catch { /* ignore */ } }
  document.documentElement.classList.add('in-tg')
  try {
    w.ready(); w.expand()
    if (w.isVersionAtLeast('6.1')) w.setHeaderColor?.('#0F4A33')
    if (w.isVersionAtLeast('7.7')) w.disableVerticalSwipes?.()
  } catch { /* old Telegram */ }
  // a first visit takes Telegram's language
  try {
    if (!localStorage.getItem('lang')) { const c = w.initDataUnsafe.user?.language_code?.toLowerCase(); if (c) saveLang(c.startsWith('ru') ? 'ru' : 'uz') }
  } catch { /* storage unavailable */ }
}

export const tgName = () => {
  const u = app?.initDataUnsafe.user
  return u ? [u.first_name, u.last_name].filter(Boolean).join(' ') || (u.username ? '@' + u.username : '') : ''
}

/* ---------- parents ---------- */
/** Opened by a parent (t.me/<bot>?startapp=p_<code> or =parent): the invitation code, '' without one; null = a coach. */
export function parentCode(): string | null {
  const s = app?.initDataUnsafe.start_param
  return s === 'parent' ? '' : s?.startsWith('p_') ? s.slice(2) : null
}
/** A call from the parent's page. Not through FT_API: a parent has no account, and a coach's token must not go along. */
export const parentCall = <T,>(what: 'page' | 'accept' | 'leave', body: object) => signedCall<T>('parent', what, body)
async function signedCall<T>(path: string, what: string, body: object): Promise<T> {
  const r = await fetch(`${API}/${path}/${what}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ initData: app!.initData, ...body }) })
  if (!r.ok) throw new Error(String(r.status))
  return (await r.json()).data
}
/* ---------- the bot's messages to the coach ---------- */
const DONE = 'pf-tg-page' // Telegram repeats start_param on every reload: a page that did its work must not come back
/** Opened by the site's link (t.me/<bot>?startapp=c_<code>): the code; '' = by "Stop the messages" of the bot; null = neither. */
export function botPage(): string | null {
  if (!inTelegram()) return null
  if (new URLSearchParams(location.search).get('tg') === 'stop') return ''
  const s = app?.initDataUnsafe.start_param
  try { if (s && sessionStorage.getItem(DONE) === s) return null } catch { /* storage unavailable */ }
  return s?.startsWith('c_') ? s.slice(2) : null
}
/** On to the app, which signs the linked coach in. */
export function leaveBotPage() {
  try { sessionStorage.setItem(DONE, app?.initDataUnsafe.start_param ?? '') } catch { /* storage unavailable */ }
  location.replace('/murabbiy')
}
export const botCall = <T,>(what: 'page' | 'accept' | 'stop', body: object) => signedCall<T>('telegram', what, body)

/** Without this permission the bot may not write to someone who has not pressed Start. */
export async function askToWrite(): Promise<void> {
  const w = app
  if (w?.initDataUnsafe.user && !w.initDataUnsafe.user.allows_write_to_pm && w.requestWriteAccess && w.isVersionAtLeast('6.9')) await new Promise<void>((ok) => w.requestWriteAccess!(() => ok()))
}

/* ---------- sign-in ---------- */
export type TgAuth = 'idle' | 'checking' | 'unlinked' | 'signingIn' | 'error'
let auth: TgAuth = 'idle'
const subs = new Set<() => void>()
function subscribe(f: () => void) { subs.add(f); return () => { subs.delete(f) } }
const setAuth = (a: TgAuth) => { auth = a; subs.forEach((f) => f()) }
export const useTgAuth = () => useSyncExternalStore(subscribe, () => auth, () => auth)

/**
 * Sign in with Telegram. create=false signs in only when this Telegram is linked to an account (the coach sees
 * nothing: the app reloads signed in); create=true makes a new account if needed, with the bot's messages on
 * (TgWelcome says so above the button) and the first steps on the home page.
 */
export async function tgSignIn(create: boolean): Promise<void> {
  if (!app) return
  setAuth(create ? 'signingIn' : 'checking')
  try {
    if (create) await askToWrite()
    const res = await FT_API.post('/auth/telegram', { initData: app.initData, create, ...(create ? { notify: true } : {}) })
    const d = res.data?.data ?? res.data
    if (!d?.accessToken) throw new Error('no token')
    tokens.save(d)
    try {
      localStorage.setItem('user', JSON.stringify(d.user))
      if (create && d.user?.id) localStorage.setItem(WELCOME_KEY, String(d.user.id))
    } catch { /* ignore */ }
    location.reload()
  } catch (e) {
    const status = (e as { response?: { status?: number } })?.response?.status
    setAuth(!create && status === 404 ? 'unlinked' : create ? 'error' : 'unlinked')
  }
}

/**
 * Signed in inside Telegram (e.g. with email): offer to link this Telegram to the account.
 * Never without the coach's own yes: the signed data comes from the address, so a prepared link could carry
 * somebody else's. The question is Telegram's own window — outside Telegram it never answers, and nothing is linked.
 */
async function tgLink() {
  const w = app!, id = w.initDataUnsafe.user?.id
  if (!id) return
  try {
    const me = (await FT_API.get('users/me')).data.data as { id: number; telegramId?: string | null }
    if (me.telegramId) return // linked already (the server never swaps it)
    const asked = `pf-tg-ask-${me.id}-${id}` // "no" is remembered on this device
    if (localStorage.getItem(asked)) return
    const yes = await new Promise<boolean>((ok) => w.showConfirm(tr(getPrefs().lang, 'tgLinkAsk').replace('{name}', () => tgName().slice(0, 60) || String(id)), ok))
    if (yes) await FT_API.post('/auth/telegram/link', { initData: w.initData })
    else localStorage.setItem(asked, '1')
  } catch { /* offline, an old Telegram without the window, or tied to another account: ask next time */ }
}

/** After initTelegram: a signed-in coach is asked to link the account, a signed-out one signs in if linked. */
export function startTelegram() {
  if (!inTelegram()) return
  // the "Tariffs" button of the bot: signed in by now, /plans itself is not a page of the Mini App
  if (tokens.access && new URLSearchParams(location.search).get('to') === 'plans') location.replace('/plans')
  else if (tokens.access) void tgLink()
  else void tgSignIn(false)
}

/* ---------- files to the chat ---------- */
/**
 * Inside Telegram, send a file to the coach's chat with the bot instead of downloading it.
 * Returns false outside Telegram (the caller downloads as usual).
 */
export async function sendToChat(file: File): Promise<boolean> {
  if (!app) return false
  const w = app
  const pdf = file.type === 'application/pdf', t = (k: Parameters<typeof tr>[1]) => tr(getPrefs().lang, k)
  const msg = { sent: t(pdf ? 'tgPdfSent' : 'tgFileSent'), blocked: t(pdf ? 'tgPdfBlocked' : 'tgFileBlocked'), failed: t(pdf ? 'tgPdfFail' : 'tgFileFail') }
  // opened without pressing Start: ask Telegram for permission to write first
  await askToWrite()
  if (!tokens.access) { w.showAlert(msg.failed); return true }
  const form = new FormData()
  form.append('file', file, file.name)
  try {
    await FT_API.post('/me/telegram/send-file', form)
    w.HapticFeedback?.notificationOccurred('success')
    w.showAlert(msg.sent)
  } catch (e) {
    const status = (e as { response?: { status?: number } })?.response?.status
    w.showAlert(status === 409 ? msg.blocked : msg.failed)
  }
  return true
}
