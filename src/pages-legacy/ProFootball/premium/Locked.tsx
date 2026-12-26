import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useT } from '../hooks'
import { signInUrl, useSync } from '../sync'
import { refreshContent, useContent } from '../content'
import { academyMembers, getAccess, hasPremium, openTeamPaywall, refreshAccess, setAcademyMembers, startTrial, teamLocked, useAccess } from './access'
import { trialNews } from './teamLock'
import { Modal } from '../components/Modal'

/** Ask the app to open the account panel (Coach Hub sign in / sign up links). */
export const openAccount = () => window.dispatchEvent(new Event('pf-open-account'))

const Lock = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
)

/** The picture of a closed drill: a pitch with a lock. */
export function LockedPitch({ maxHeight }: { maxHeight?: number }) {
  const { t } = useT()
  return (
    <div className="locked-pitch" style={maxHeight ? { maxHeight, height: maxHeight } : undefined}>
      <Lock size={maxHeight && maxHeight < 60 ? 16 : 26} />
      {(!maxHeight || maxHeight >= 60) && <span>{t('premium')}</span>}
    </div>
  )
}

/** Small chip on a card: free / premium. */
export function AccessChip({ locked }: { locked: boolean }) {
  const { t } = useT()
  return locked ? <span className="chip lock-chip"><Lock size={12} /> {t('premium')}</span> : <span className="chip free-chip">{t('freeL')}</span>
}

/** What the coach sees instead of closed content: what Premium gives and the way to the Coach Hub plans. */
type Why = 'drill' | 'plan' | 'team' | 'generic'
export function PaywallBody({ why }: { why: Why }) {
  const { t } = useT()
  const { email } = useSync()
  const { drills } = useContent()
  const a = useAccess()
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState(false)
  const check = async () => {
    setBusy(true); setNote(false)
    await refreshAccess()
    setBusy(false)
    if (hasPremium(getAccess())) refreshContent(); else setNote(true)
  }
  return (
    <div className="paywall">
      <div className="pw-head"><Lock size={28} /><div><b>{t('pwTitle')}</b></div></div>
      <p>{t(why === 'drill' ? 'pwDrill' : why === 'plan' ? 'pwPlan' : why === 'team' ? 'pwTeam' : 'pwGeneric')}</p>
      <h3 className="label">{t('pwGet')}</h3>
      <ul className="pw-list">
        <li>{t('pw1')} ({drills.length})</li>
        <li>{t('pw2')}</li>
        <li>{t('pw6')}</li>
        <li>{t('pw3')}</li>
        <li>{t('pw5')}</li>
        <li>{t('pw4')}</li>
      </ul>
      {!email ? (
        <>
          <p className="sub">{t('pwSignIn')}</p>
          <a className="btn" href={signInUrl()}>{t('pwSignInBtn')}</a>
        </>
      ) : !hasPremium(a) && (
        <>
          <p className="sub">{t('pwYourAcc')}: <b>{email}</b></p>
          <div className="row" style={{ justifyContent: 'flex-start', flexWrap: 'wrap' }}>
            <Link className="btn" href="/plans">{t('pwPlans')}</Link>
            <button className="btn ghost" onClick={check} disabled={busy}>{busy ? '…' : t('pwCheck')}</button>
          </div>
        </>
      )}
      {note && <p className="note err">{t('pwNotYet')}</p>}
    </div>
  )
}

export function PaywallModal({ title, why, onClose }: { title?: string; why: Why; onClose: () => void }) {
  const { t } = useT()
  return <Modal title={title ?? t('pwTitle')} onClose={onClose}><PaywallBody why={why} /><button className="btn ghost" onClick={onClose}>{t('close')}</button></Modal>
}

/** Starts the free days from a button. */
export function useStartTrial() {
  const [state, setState] = useState<'' | 'busy' | 'err' | 'on'>('')
  const start = async () => {
    setState('busy')
    const r = await startTrial()
    if (r === 'none') { window.location.href = '/plans'; return }
    if (r === 'error') { setState('err'); return }
    setState(hasPremium(getAccess()) ? 'on' : '')
    refreshContent()
  }
  return { state, start }
}

/** On the Today and team pages: the free days on offer, how long they last, or that they are over. */
export function PremiumNote({ team }: { team?: boolean }) {
  const { t, months } = useT()
  const a = useAccess()
  const { state, start } = useStartTrial()
  const news = trialNews(a)
  const d = a.until ? new Date(a.until) : null
  const plans = <Link className="btn small" href="/plans">{t('pwPlans')}</Link>
  if (state === 'on' && a.premium) return <div className="note ok" role="status">{t('trOn').replace('{d}', d ? `${d.getDate()} ${months[d.getMonth()]}` : '')}</div>
  if (news === 'offer') {
    return (
      <div className="note note-act">
        <span><b>{t('trOffer')}</b> {t('trOfferText')}{state === 'err' && <><br />{t('prErr')}</>}</span>
        <button className="btn small" disabled={state === 'busy'} onClick={start}>{state === 'busy' ? '…' : t('trStart')}</button>
      </div>
    )
  }
  if (typeof news === 'number') return <div className="note note-act"><span><b>{news === 0 ? t('trToday') : news === 1 ? t('trTomorrow') : t('trLeft').replace('{n}', String(news))}</b> {t('trKeep')}</span>{plans}</div>
  if (team && a.checked && !a.signedIn) return <div className="note note-act"><span><b>{t('tmGuest')}</b> {t('tmGuestText')}</span><a className="btn small" href={signInUrl().replace('/login', '/register')}>{t('tmGuestBtn')}</a></div>
  if (team && teamLocked(a)) return <div className="note note-act"><span><Lock size={14} /> {t('tmLocked')}</span><button className="btn small" onClick={openTeamPaywall}>{t('premiumMore')}</button></div>
  if (news === 'over') return <div className="note note-act"><span><b>{t('trOver')}</b> {t('trOverText')}</span>{plans}</div>
  if (!team || !a.trial || !d) return null
  return <div className="note note-act"><span>{t('tmTrial').replace('{d}', `${d.getDate()} ${months[d.getMonth()]}`)}</span><Link className="btn ghost small" href="/plans">{t('pwPlans')}</Link></div>
}

/** Premium state line for the account panel (and the academy owner's coach list). */
export function PremiumLine() {
  const { t, lang, months } = useT()
  const a = useAccess()
  const [open, setOpen] = useState(false)
  if (!a.signedIn || !a.checked) return null
  const on = hasPremium(a)
  const d = a.until ? new Date(a.until) : null
  const name = a.plan ? (lang === 'ru' ? a.plan.ru : a.plan.uz) : t('premiumOn')
  return (
    <>
      <div className={'premium-line' + (on ? ' on' : '')}>
        <span>{on ? <>★ {name}{d ? ` · ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()} ${t('premiumTill')}` : ''}</> : t('premiumOff')}</span>
        {!on && <button className="linkish" onClick={() => setOpen(true)}>{t('premiumMore')}</button>}
        {open && <PaywallModal why="generic" onClose={() => setOpen(false)} />}
      </div>
      {on && a.owner && <AcademyMembers />}
    </>
  )
}

function AcademyMembers() {
  const { t } = useT()
  const [text, setText] = useState<string | null>(null)
  const [msg, setMsg] = useState<{ text: string; err?: boolean } | null>(null)
  const [failed, setFailed] = useState(false)
  const load = () => { setFailed(false); academyMembers().then((l) => (l ? setText(l.join('\n')) : setFailed(true))) }
  useEffect(load, [])
  // saving replaces the whole list, so without the current one there is nothing to edit
  if (failed) return <div className="acad"><p className="note err">{t('acadLoadErr')}</p><button className="btn ghost small" onClick={load}>{t('acadRetry')}</button></div>
  if (text === null) return null
  const list = text.split(/[\s,;]+/).filter((x) => x.includes('@'))
  return (
    <div className="acad">
      <b>{t('acadTitle')} ({list.length})</b>
      <p className="sub">{t('acadHint')}</p>
      <textarea rows={4} value={text} onChange={(e) => { setText(e.target.value); setMsg(null) }} placeholder="murabbiy@gmail.com" />
      <button className="btn small" onClick={async () => {
        const r = await setAcademyMembers(list)
        setMsg(r === 'ok' ? { text: t('acadSaved') } : { text: t('payErr'), err: true })
      }}>{t('acadSave')}</button>
      {msg && <p className={'note' + (msg.err ? ' err' : ' ok')}>{msg.text}</p>}
    </div>
  )
}
