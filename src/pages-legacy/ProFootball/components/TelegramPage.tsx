import { useEffect, useState } from 'react'
import PfMark from '@/components/ui/Logo/PfMark'
import { tr, type Key } from '../i18n'
import { askToWrite, botCall, botPage, leaveBotPage } from '../telegram'

/** Opened from the site's "Connect Telegram" link, or from "Stop the messages" under a message of the bot. No account needed here. */
export default function TelegramPage() {
  const [lang, setLang] = useState<'uz' | 'ru'>(() => { try { return localStorage.getItem('lang') === 'ru' ? 'ru' : 'uz' } catch { return 'uz' } })
  const t = (k: Key) => tr(lang, k)
  const [code] = useState(botPage) // '' = stop the messages
  const [who, setWho] = useState<{ name: string | null; email: string | null }>()
  const [state, setState] = useState<'' | 'busy' | 'err' | 'old' | 'taken' | 'nowrite' | 'on' | 'off'>('')
  const failed = (e: unknown) => setState({ '404': 'old', '409': 'taken' }[(e as Error).message] as 'old' | 'taken' | undefined ?? 'err')
  useEffect(() => { if (code) botCall<typeof who>('page', { code }).then(setWho).catch(failed) }, [code])
  useEffect(() => { document.documentElement.lang = lang; document.title = 'Pro Football' }, [lang])
  const accept = async () => {
    setState('busy')
    try {
      await askToWrite()
      setState((await botCall<{ canWrite: boolean }>('accept', { code })).canWrite ? 'on' : 'nowrite')
    } catch (e) { failed(e) }
  }
  const stop = () => { setState('busy'); botCall('stop', {}).then(() => setState('off')).catch(failed) }
  const note = ({ err: 'prErr', old: 'tcOld', taken: 'tcTaken', nowrite: 'tcNoWrite' } as Record<string, Key>)[state]
  const open = <button className="btn big" onClick={leaveBotPage}>{t('tcOpen')}</button>
  return (
    <div className="prp">
      <header><PfMark size={44} /><div className="lang" role="group" aria-label="Til / Язык">{(['uz', 'ru'] as const).map((l) => <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)}>{l.toUpperCase()}</button>)}</div></header>
      {note && <p className="note err" role="alert">{t(note)}</p>}
      {state === 'on' || state === 'off' ? <><p className="note ok" role="status">{t(state === 'on' ? 'tcOn' : 'tcOff')}</p>{open}</>
        : code === '' ? (
          <section className="panel">
            <h1>{t('tcStopT')}</h1>
            <p>{t('tcStopText')}</p>
            <button className="btn big" disabled={state === 'busy'} onClick={stop}>{state === 'busy' ? '…' : t('tcStop')}</button>
          </section>
        ) : who ? (
          <section className="panel">
            <h1>{t('tcTitle')}</h1>
            <p><b>{who.name}</b>{who.name && who.email && <br />}{who.email && <span className="muted">{who.email}</span>}</p>
            <p>{t('tcAsk')}</p>
            <ul>{(['tcGet1', 'tcGet2', 'tcGet3'] as const).map((k) => <li key={k}>{t(k)}</li>)}</ul>
            <p>{t('tcMine')}</p>
            <button className="btn big" disabled={state === 'busy'} onClick={accept}>{state === 'busy' ? '…' : t('prpAgree')}</button>
            <p className="muted small-note">{t('tcNo')}</p>
          </section>
        ) : state ? open : <p className="muted">{t('prLoading')}</p>}
    </div>
  )
}
