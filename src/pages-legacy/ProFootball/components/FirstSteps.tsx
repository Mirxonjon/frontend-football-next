import { useEffect, useState } from 'react'
import { WELCOME_KEY } from '@/lib/nextPath'
import { useT } from '../hooks'
import { hasPremium, useAccess } from '../premium/access'
import { useStartTrial } from '../premium/Locked'
import { trialNews } from '../premium/teamLock'
import { setIntent, setPrefs, useData } from '../store'
import { useSync } from '../sync'
import { PHASES } from '../types'
import { Ic } from './Icon'

const forMe = () => {
  try { return localStorage.getItem(WELCOME_KEY) === String(JSON.parse(localStorage.getItem('user') || 'null')?.id) } catch { return false }
}
const forget = () => { try { localStorage.removeItem(WELCOME_KEY) } catch { /* storage unavailable */ } }

/** The three first steps of a coach who has just signed up (nextPath.ts sets the mark); null for everybody else, and once they are done or closed. */
export function useFirstSteps() {
  const a = useAccess()
  const data = useData()
  const { email } = useSync()
  const [on, setOn] = useState(forMe)
  const done = [
    hasPremium(a) || a.trialUsed,
    data.sessions.some((s) => PHASES.some((p) => s.phases[p].length)),
    data.players.length > 0,
  ]
  const all = done.every(Boolean)
  useEffect(() => { if (on && all) { forget(); setOn(false) } }, [on, all])
  // the end of the free days is more important than the steps
  if (!on || all || !email || typeof trialNews(a) === 'number') return null
  return { done, onClose: () => { forget(); setOn(false) } }
}

export function FirstSteps({ done, onClose }: { done: boolean[]; onClose: () => void }) {
  const { t } = useT()
  const { state, start } = useStartTrial()
  const steps = [
    { text: t(done[0] ? 'fsTrialOn' : 'fsTrial'), btn: state === 'busy' ? '…' : t('trStart'), go: start },
    { text: t('fsPlan'), btn: t('fsPick'), go: () => { setIntent('templates'); setPrefs({ tab: 'plan' }) } },
    { text: t('fsTeam'), btn: t('fsAdd'), go: () => setPrefs({ tab: 'team', teamView: 'att' }) },
  ]
  const now = done.indexOf(false)
  return (
    <section className="fs" aria-labelledby="fs-h">
      <div className="fs-h">
        <div><h2 id="fs-h">{t('fsTitle')}</h2><p>{t('fsSub')}</p></div>
        <button className="modal-x" onClick={onClose} aria-label={t('close')} title={t('close')}>×</button>
      </div>
      <ol>
        {steps.map((s, i) => (
          <li key={i} className={done[i] ? 'done' : ''}>
            {done[i] ? <span className="fs-n" role="img" aria-label={t('fsDone')}><Ic n="check" /></span> : <span className="fs-n">{i + 1}</span>}
            <span className="fs-t">{s.text}</span>
            {!done[i] && <button className={'btn small' + (i === now ? '' : ' ghost')} disabled={i === 0 && state === 'busy'} onClick={s.go}>{s.btn}</button>}
          </li>
        ))}
      </ol>
      {state === 'err' && <p className="note err" role="alert">{t('prErr')}</p>}
    </section>
  )
}
