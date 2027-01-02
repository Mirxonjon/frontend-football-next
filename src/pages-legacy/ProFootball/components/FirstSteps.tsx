import { useEffect, useState } from 'react'
import { WELCOME_KEY } from '@/lib/nextPath'
import { useTelegramOn } from '../coachTelegram'
import { useContent } from '../content'
import { iso, uid } from '../dates'
import { groupForPlan, playedGroups } from '../groups'
import { useT } from '../hooks'
import { isLocked, useAccess } from '../premium/access'
import { PaywallModal, PremiumNote } from '../premium/Locked'
import { trialNews } from '../premium/teamLock'
import { getProfile, saveProfile } from '../profile'
import { setPrefs, update, useData } from '../store'
import { useSync } from '../sync'
import { PHASES, type Template } from '../types'
import { ConnectTelegram } from './ConnectTelegram'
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
  const tg = useTelegramOn()
  const [on, setOn] = useState(forMe)
  const done = [
    data.sessions.some((s) => PHASES.some((p) => s.phases[p].length)),
    tg === true,
    data.players.length > 0,
  ]
  const all = done.every(Boolean)
  useEffect(() => { if (on && all) { forget(); setOn(false) } }, [on, all])
  // the end of the free days, near or past, is more important than the steps
  const news = trialNews(a)
  if (!on || all || !email || typeof news === 'number' || news === 'over') return null
  return { done, onClose: () => { forget(); setOn(false) } }
}

export function FirstSteps({ done, onClose }: { done: boolean[]; onClose: () => void }) {
  const { t, L, months } = useT()
  const a = useAccess()
  const data = useData()
  const { plans, planAges } = useContent()
  const [tg, setTg] = useState(false)
  const [pw, setPw] = useState<Template | null>(null)
  const until = a.premium && a.trial && a.until ? new Date(a.until) : null

  /** One tap on an age: its first ready session is today's. */
  const today = (ages: string) => {
    const list = plans.filter((p) => p.ages === ages)
    const plan = list.find((p) => !isLocked('plan', p.id, a))
    if (!plan) { setPw(list[0]); return }
    const id = uid()
    const group = groupForPlan(ages, playedGroups(data)) ?? 'U12'
    const ok = update((d) => ({
      ...d,
      groups: d.groups.includes(group) ? d.groups : [...d.groups, group],
      sessions: [...d.sessions, { id, date: iso(new Date()), time: '16:00', group, goal: L(plan.title), phases: { warm: [...plan.phases.warm], main: [...plan.phases.main], cool: [...plan.phases.cool] }, att: {} }],
    }))
    if (!ok) return
    const me = getProfile()
    // the bot picks the coach's sessions by this age
    if (!me.ages) saveProfile({ ...me, ages: ages.replace(/\d+/g, 'U$&') })
    setPrefs({ selected: id, tab: 'plan' })
  }

  const steps = [
    { text: t('fsPlan'), btn: null },
    { text: t('fsTg'), btn: <button className={'btn small' + (done[0] ? '' : ' ghost')} onClick={() => setTg(true)}>{t('tcBtn')}</button> },
    { text: t('fsTeam'), btn: <button className={'btn small' + (done[0] && done[1] ? '' : ' ghost')} onClick={() => setPrefs({ tab: 'team', teamView: 'att' })}>{t('fsAdd')}</button> },
  ]
  return (
    <>
      {trialNews(a) === 'offer' && <PremiumNote />}
      <section className="fs" aria-labelledby="fs-h">
        <div className="fs-h">
          <div><h2 id="fs-h">{t('fsTitle')}</h2><p>{until && <>{t('trOn').replace('{d}', `${until.getDate()} ${months[until.getMonth()]}`)} </>}{t('fsSub')}</p></div>
          <button className="modal-x" onClick={onClose} aria-label={t('close')} title={t('close')}>×</button>
        </div>
        <ol>
          {steps.map((s, i) => (
            <li key={i} className={done[i] ? 'done' : ''}>
              {done[i] ? <span className="fs-n" role="img" aria-label={t('fsDone')}><Ic n="check" /></span> : <span className="fs-n">{i + 1}</span>}
              <span className="fs-t">{s.text}</span>
              {!done[i] && s.btn}
              {i === 0 && !done[0] && (
                <div className="fs-ages" role="group" aria-label={t('age')}>
                  {planAges.filter((x) => plans.some((p) => p.ages === x)).map((x) => <button key={x} className="btn small" onClick={() => today(x)}>{x === 'Pro' ? t('proBand') : x}</button>)}
                </div>
              )}
            </li>
          ))}
        </ol>
      </section>
      {tg && <ConnectTelegram onClose={() => setTg(false)} />}
      {pw && <PaywallModal title={L(pw.title)} why="plan" onClose={() => setPw(null)} />}
    </>
  )
}
