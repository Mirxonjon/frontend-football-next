import { useEffect, useState } from 'react'
import PfMark from '@/components/ui/Logo/PfMark'
import { ConfirmButton } from './Modal'
import { tr, type Key } from '../i18n'
import { askToWrite, parentCall, parentCode } from '../telegram'

interface Kid { child: string; group: string; coach: string }
interface Page { children: (Kid & { id: number })[]; invite: (Kid & { full: boolean }) | null; expired: boolean }

/** What a parent sees when the coach's link opens in Telegram: the consent, then the children they follow. No account. */
export default function ParentPage() {
  const [lang, setLang] = useState<'uz' | 'ru'>(() => { try { return localStorage.getItem('lang') === 'ru' ? 'ru' : 'uz' } catch { return 'uz' } })
  const t = (k: Key) => tr(lang, k)
  const code = parentCode() || undefined
  const [page, setPage] = useState<Page>()
  const [state, setState] = useState<'' | 'busy' | 'err' | 'joined' | 'nowrite'>('')
  const load = () => parentCall<Page>('page', { code }).then(setPage)
  useEffect(() => { load().catch(() => setState('err')) }, [])
  useEffect(() => { document.documentElement.lang = lang; document.title = 'Pro Football' }, [lang])
  const accept = async () => {
    setState('busy')
    try {
      await askToWrite()
      const r = await parentCall<{ canWrite: boolean }>('accept', { code, lang })
      await load()
      setState(r.canWrite ? 'joined' : 'nowrite')
    } catch { setState('err') }
  }
  const leave = (id: number) => parentCall('leave', { id }).then(load).then(() => setState('')).catch(() => setState('err'))
  const inv = page?.invite
  return (
    <div className="prp">
      <header><PfMark size={44} /><div className="lang" role="group" aria-label="Til / Язык">{(['uz', 'ru'] as const).map((l) => <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)}>{l.toUpperCase()}</button>)}</div></header>
      {!page && state !== 'err' && <p className="muted">{t('prLoading')}</p>}
      {state === 'err' && <p className="note err" role="alert">{t('prErr')}</p>}
      {state === 'joined' && <p className="note ok" role="status">{t('prpJoined')}</p>}
      {state === 'nowrite' && <p className="note" role="alert">{t('prpNoWrite')}</p>}
      {page?.expired && <p className="note">{t('prpExpired')}</p>}
      {inv?.full && <p className="note">{t('prpFull')}</p>}
      {inv && !inv.full && (
        <section className="panel">
          <h1>{inv.child}</h1>
          <p className="muted">{inv.group}{inv.coach && ` · ${t('prpCoach')}: ${inv.coach}`}</p>
          <p>{t('prpAsk')}</p>
          <h2>{t('prpGet')}</h2>
          <ul>{(['prpGet1', 'prpGet2', 'prpGet3', 'prpGet4'] as const).map((k) => <li key={k}>{t(k)}</li>)}</ul>
          <h2>{t('prpData')}</h2>
          <p>{t('prpDataText')}</p>
          <button className="btn big" disabled={state === 'busy'} onClick={accept}>{state === 'busy' ? '…' : t('prpAgree')}</button>
          <p className="muted small-note">{t('prpNo')}</p>
        </section>
      )}
      {!!page?.children.length && (
        <section className="panel">
          <h2>{t('prpKids')}</h2>
          <ul className="att-list">{page.children.map((c) => (
            <li key={c.id} className="pr-row"><span><b>{c.child}</b><small className="muted">{c.group}{c.coach && ` · ${c.coach}`}</small></span>
              <ConfirmButton label={t('prpStop')} confirmLabel={t('yes')} onConfirm={() => leave(c.id)} /></li>
          ))}</ul>
        </section>
      )}
      {page && !page.children.length && !inv && !page.expired && <p className="note">{t('prpNobody')}</p>}
    </div>
  )
}
