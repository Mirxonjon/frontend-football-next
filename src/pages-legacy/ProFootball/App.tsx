import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Ic } from './components/Icon'
import { usePrefs, setPrefs, takeIntent, type Tab } from './store'
import { useTabHistory } from './back'
import { useT } from './hooks'
import { Plan } from './pages/Plan'
import { Home } from './pages/Home'
import { Drills } from './pages/Drills'
import { Team } from './pages/Team'
import { Calendar } from './pages/Calendar'
import { Knowledge } from './pages/Knowledge'
import { Profile } from './pages/Profile'
import { SyncBadge, SyncPanel, OfflineBar, StorageBar } from './components/SyncPanel'
import { CabinetHeader } from './components/CabinetHeader'
import { SharedDrill } from './components/SharedDrill'
import { Boundary, PageFailed } from './components/Boundary'
import { PaywallModal } from './premium/Locked'
import { TgWelcome } from './components/TgWelcome'
import { BellButton, Notices } from './components/Notices'
import { useNotifications } from '@/hook/useNotifications'
import { syncUserLanguage } from '@/api/userLanguage'
import { saveLang } from '@/store/slice/lang'
import PfMark from '@/components/ui/Logo/PfMark'

const ICON: Record<Tab, React.ReactNode> = {
  home: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></svg>,
  plan: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></svg>,
  drills: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 4l7 15H5z" /><path d="M8 13h8" /></svg>,
  team: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9" r="2.5" /><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M15 20c0-2.5 1.5-4.5 4-4.5" /></svg>,
  know: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z" /><path d="M4 19V5M8 7h6" /></svg>,
  cal: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>,
  me: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" /></svg>,
}
const TABS: Tab[] = ['home', 'plan', 'drills', 'know', 'team', 'cal']

export default function App() {
  const { theme } = usePrefs()
  useEffect(() => { if (theme) document.documentElement.dataset.theme = theme; else delete document.documentElement.dataset.theme }, [theme])
  return <CoachApp />
}

/** PF language button = the site language (Coach Hub keeps it in localStorage "lang" and on the account). */
function setLang(l: 'uz' | 'ru') {
  setPrefs({ lang: l })
  saveLang(l)
  syncUserLanguage(l)
}

function CoachApp() {
  const { tab, lang, theme, cab } = usePrefs()
  // a konspekt or team opened from the cabinet stays in the cabinet
  const inCab = tab === 'me' || (!!cab && (tab === 'plan' || tab === 'team'))
  useEffect(() => { if (cab && !inCab) setPrefs({ cab: false }) }, [cab, inCab])
  useTabHistory<Tab>(tab, (t) => setPrefs({ tab: t }))
  const { t } = useT()
  const [sync, setSync] = useState(false)
  useEffect(() => { const on = () => setSync(true); window.addEventListener('pf-open-account', on); return () => window.removeEventListener('pf-open-account', on) }, [])
  const notes = useNotifications()
  const [bell, setBell] = useState(false)
  const [pay, setPay] = useState(false)
  useEffect(() => { const on = () => setPay(true); window.addEventListener('pf-open-premium', on); return () => window.removeEventListener('pf-open-premium', on) }, [])
  // /academy opens the account window (its Academy part lives there)
  useEffect(() => { if (takeIntent('account')) setSync(true) }, [])
  // the page title comes from each route's metadata (SEO), so only the language is set here
  useEffect(() => { document.documentElement.lang = lang }, [lang])
  // the first title is the route's own (SSR, e.g. a drill's name) until the coach switches tab or language
  const shown = useRef({ tab, lang })
  useEffect(() => {
    if (shown.current.tab === tab && shown.current.lang === lang) return
    shown.current = { tab, lang }
    document.title = `${t(tab)} — Pro Football`
  }, [tab, lang, t])
  const Page = { home: Home, plan: Plan, drills: Drills, team: Team, cal: Calendar, know: Knowledge, me: Profile }[tab]
  const extra = (
    <>
      <SharedDrill />
      <TgWelcome />
      {/* after the drill card, so the sign-in window opened from it is on top */}
      {pay && <PaywallModal why="team" onClose={() => setPay(false)} />}
      {bell && <Notices notes={notes} onClose={() => setBell(false)} />}
      {sync && <SyncPanel onClose={() => setSync(false)} />}
    </>
  )
  if (inCab) return (
    <div className="app cab">
      <CabinetHeader><LangButtons /><BellButton notes={notes} onClick={() => setBell(true)} /><ThemeButton theme={theme} /></CabinetHeader>
      <main><StorageBar /><OfflineBar /><div className="wrap" key={tab}>
        {tab !== 'me' && <button className="cab-back" onClick={() => setPrefs({ tab: 'me' })}><span aria-hidden="true">← </span>{t('meTitle')}</button>}
        <Boundary fallback={<PageFailed />}><Page /></Boundary>
      </div></main>
      {extra}
    </div>
  )
  return (
    <div className="app">
      <header className="mtop"><Link className="mbrand" href="/" aria-label={t('toSite')} title={t('toSite')}><span aria-hidden="true">←</span><PfMark size={38} /></Link></header>
      <aside className="rail">
        <Link className="brand" href="/" title={t('toSite')}><PfMark className="pf-mark" size={50} /><span className="brand-back"><span aria-hidden="true">← </span>{t('toSite')}</span></Link>
        <nav className="nav">
          {TABS.map((k) => (
            <button key={k} aria-current={tab === k} onClick={() => setPrefs({ tab: k, cab: false })}>{ICON[k]}<span>{t(k)}</span></button>
          ))}
          {/* opens the cabinet; on the phone it opens from the avatar on "Bugun" */}
          <button className="nav-me" onClick={() => setPrefs({ tab: 'me' })}>{ICON.me}<span>{t('me')}</span></button>
        </nav>
        <div className="rail-foot">
          <div className="row-ctl">
            <SyncBadge onClick={() => setPrefs({ tab: 'me' })} />
            <BellButton notes={notes} onClick={() => setBell(true)} />
            <ThemeButton theme={theme} />
          </div>
          <LangButtons />
        </div>
      </aside>
      <main><StorageBar /><OfflineBar /><div className="wrap" key={tab}><Boundary fallback={<PageFailed />}><Page /></Boundary></div></main>
      {extra}
    </div>
  )
}

function LangButtons() {
  const { lang } = usePrefs()
  return (
    <div className="lang" role="group" aria-label="Til / Язык">
      {(['uz', 'ru'] as const).map((l) => (
        <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)}>{l.toUpperCase()}</button>
      ))}
    </div>
  )
}

/** Sun / moon switch: shows the mode you switch TO, with its name as the tooltip. */
function ThemeButton({ theme }: { theme?: 'light' | 'dark' }) {
  const { t } = useT()
  const dark = theme ? theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
  const label = dark ? t('themeLight') : t('themeDark')
  return (
    <button className="theme-btn" aria-label={label} title={label} onClick={() => setPrefs({ theme: dark ? 'light' : 'dark' })}>
      <Ic n={dark ? 'sun' : 'moon'} />
    </button>
  )
}
