import { PremiumLine } from '../premium/Locked'
import { Modal } from './Modal'
import { useT } from '../hooks'
import type { Key } from '../i18n'
import { useSync, signOut, syncNow, signInUrl, type SyncState } from '../sync'
import { useState } from 'react'
import { useOffline } from '../offline'
import { useStorageProblem } from '../kv'
import { useProfile } from '../profile'
import { setPrefs } from '../store'
import { Ic } from './Icon'
import { CoachAvatar } from './ProfileForm'

const STATUS_KEY: Record<SyncState, Key> = {
  disabled: 'syncOff', signedOut: 'syncOff', syncing: 'syncing', synced: 'syncOn', offline: 'syncOffline', error: 'syncErr',
}

export function SyncBadge({ onClick }: { onClick: () => void }) {
  const { t } = useT()
  const { status, email } = useSync()
  const me = useProfile()
  const label = t(STATUS_KEY[status])
  // not signed in: a clear sign-up / sign-in button instead of a vague status pill
  if (status === 'signedOut' || (status !== 'disabled' && !email)) {
    return (
      <button className="acct-btn" onClick={onClick} title={t('signUp') + ' / ' + t('signIn')}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" /></svg>
        <span className="acct-long">{t('signUp')} / {t('signIn')}</span>
        <span className="acct-short">{t('signIn')}</span>
      </button>
    )
  }
  if (email) {
    return (
      <button className={'acct-me s-' + status} onClick={onClick} aria-label={t('me') + ' · ' + (me.name || email) + ' · ' + label} title={(me.name || email) + ' · ' + label}>
        <span className="acct-av">{me.photo || me.name ? <CoachAvatar p={me} size={30} /> : email[0].toUpperCase()}<span className="sdot" /></span>
        <span className="acct-txt"><b>{me.name || email}</b><small>{label}</small></span>
      </button>
    )
  }
  return <button className={'sync-badge s-' + status} onClick={onClick} aria-label={t('sync') + ': ' + label} title={label}><span className="sdot" /><span className="slabel">{label}</span></button>
}

/** Account window: Coach Hub sign-in / sign-up links, or the signed-in account with its sync state. */
export function SyncPanel({ onClose }: { onClose: () => void }) {
  const { t, lang } = useT()
  const { status, email, pending, lastSync } = useSync()
  const [busy, setBusy] = useState(false)
  const [outErr, setOutErr] = useState(false)
  const time = lastSync ? new Date(lastSync).toLocaleTimeString(lang === 'ru' ? 'ru-RU' : 'uz-UZ', { hour: '2-digit', minute: '2-digit' }) : null
  const next = encodeURIComponent(location.pathname + location.search)

  return (
    <Modal title={email ? t('sync') : t('signUp') + ' / ' + t('signIn')} onClose={onClose}>
      {email ? (
        <div className="sync-in">
          <p>{t('signedAs')} <b>{email}</b></p>
          <div className="row"><button className="btn small" onClick={() => { setPrefs({ tab: 'me' }); onClose() }}><Ic n="user" />{t('meTitle')}</button></div>
          <PremiumLine />
          <p className={'sync-line s-' + status}><span className="sdot" />{t(STATUS_KEY[status])}{time && <span className="muted"> · {t('lastSync')}: {time}</span>}</p>
          {pending > 0 && <p className="note">{pending} {t('pendingN')}</p>}
          <div className="row"><button className="btn ghost" disabled={status === 'syncing'} onClick={() => syncNow()}>{t('syncNow')}</button></div>
          <p className="muted small">{t('signOutNote')}</p>
          {outErr && <p className="note err" role="alert">{t('ePending')}</p>}
          <div className="row">
            <button className="btn ghost danger" disabled={busy} onClick={async () => { setBusy(true); const r = await signOut(outErr); setBusy(false); if (r) setOutErr(true); else location.href = '/' }}>
              {outErr ? t('signOutAnyway') : t('signOut')}
            </button>
          </div>
        </div>
      ) : (
        <div className="form sync-form">
          <p className="full">{t('syncHelp')}</p>
          <div className="row full">
            <a className="btn" href={signInUrl()}>{t('signIn')}</a>
            <a className="btn ghost" href={'/register?next=' + next}>{t('signUp')}</a>
          </div>
        </div>
      )}
      <div className="row"><button className="btn ghost" onClick={onClose}>{t('close')}</button></div>
    </Modal>
  )
}

/** Thin bar on top of every page while there is no internet. */
/** Shown when the device refuses to save (storage full), so edits are never lost silently. */
export function StorageBar() {
  const { t } = useT()
  const problem = useStorageProblem()
  if (!problem) return null
  return <div className="off-bar store-bar" role="alert">{t('storeFull')}</div>
}

export function OfflineBar() {
  const { t } = useT()
  const { online } = useOffline()
  if (online) return null
  return <div className="off-bar" role="status">{t('offBar')}</div>
}
