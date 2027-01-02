import { useEffect, useState } from 'react'
import { useT } from '../hooks'
import { useSync } from '../sync'
import { connectCode, connectLink, refreshTelegram, telegramOff, useTelegramOn } from '../coachTelegram'
import { askToWrite, botCall, inTelegram } from '../telegram'
import { Modal } from './Modal'
import { Ic } from './Icon'
import { TgIcon } from './TgWelcome'

const CLOSED = 'pf-tg-offer'

/** What the bot will send, and the way to it. Closes itself once the coach has agreed in Telegram. */
export function ConnectTelegram({ onClose }: { onClose: () => void }) {
  const { t } = useT()
  const on = useTelegramOn()
  const [code, setCode] = useState('')
  const [state, setState] = useState<'' | 'busy' | 'err' | 'taken' | 'nowrite'>('')
  // the code is fetched first, so that the button is a plain link: a window opened later gets blocked on phones
  const load = () => { setState(''); connectCode().then(setCode).catch(() => setState('err')) }
  useEffect(load, [])
  const here = async () => { // already inside Telegram: nothing to open
    setState('busy')
    try {
      await askToWrite()
      const r = await botCall<{ canWrite: boolean }>('accept', { code })
      setState(r.canWrite ? '' : 'nowrite')
      await refreshTelegram()
    } catch (e) { setState((e as Error).message === '409' ? 'taken' : 'err') }
  }
  return (
    <Modal title={t('tcTitle')} onClose={onClose}>
      {on ? <p className="note ok" role="status">{t('tcOn')}</p> : (
        <div className="tg-welcome">
          <p>{t('tcAsk')}</p>
          <ul>{(['tcGet1', 'tcGet2', 'tcGet3'] as const).map((k) => <li key={k}>{t(k)}</li>)}</ul>
          {state && state !== 'busy' && <p className="note err" role="alert">{t(state === 'taken' ? 'tcTaken' : state === 'nowrite' ? 'tcNoWrite' : 'prErr')}</p>}
          {inTelegram()
            ? <button className="btn tg-btn" disabled={!code || state === 'busy'} onClick={here}><TgIcon />{state === 'busy' ? '…' : t('prpAgree')}</button>
            : code
              ? <a className="btn tg-btn" href={connectLink(code)} target="_blank" rel="noreferrer"><TgIcon />{t('tcGo')}</a>
              : <button className="btn tg-btn" disabled={!state} onClick={load}><TgIcon />{state ? t('acadRetry') : '…'}</button>}
          {!inTelegram() && <p className="muted small-note">{t('tcHow')}</p>}
        </div>
      )}
      <div className="row"><button className="btn ghost" onClick={onClose}>{t('close')}</button></div>
    </Modal>
  )
}

/** On the Today page for a coach the bot does not write to yet. Closed once, it stays closed on this device; the profile keeps the button. */
export function TelegramOffer() {
  const { t } = useT()
  const on = useTelegramOn()
  const [open, setOpen] = useState(false)
  const [closed, setClosed] = useState(() => { try { return localStorage.getItem(CLOSED) === '1' } catch { return false } })
  if (!open && (on !== false || closed)) return null
  return (
    <>
      {on === false && !closed && (
        <div className="note note-act">
          <span><b>{t('tcTitle')}</b> {t('tcShort')}</span>
          <span className="row">
            <button className="btn small" onClick={() => setOpen(true)}>{t('tcBtn')}</button>
            <button className="modal-x" aria-label={t('close')} title={t('close')} onClick={() => { setClosed(true); try { localStorage.setItem(CLOSED, '1') } catch { /* storage unavailable */ } }}>×</button>
          </span>
        </div>
      )}
      {open && <ConnectTelegram onClose={() => setOpen(false)} />}
    </>
  )
}

/** In the profile: turn the messages on or off at any time. */
export function TelegramSwitch() {
  const { t } = useT()
  const { email } = useSync()
  const on = useTelegramOn()
  const [open, setOpen] = useState(false)
  const [state, setState] = useState<'' | 'busy' | 'err'>('')
  if (!email || on === null) return null
  const off = () => { setState('busy'); telegramOff().then(() => setState('')).catch(() => setState('err')) }
  return (
    <>
      <button className="btn ghost small" disabled={state === 'busy'} onClick={on ? off : () => setOpen(true)}><Ic n="send" />{t(on ? 'tcStop' : 'tcTitle')}</button>
      {state === 'err' && <p className="note err" role="alert">{t('prErr')}</p>}
      {open && <ConnectTelegram onClose={() => setOpen(false)} />}
    </>
  )
}
