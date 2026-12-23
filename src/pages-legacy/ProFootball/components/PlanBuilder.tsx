import { useState } from 'react'
import { DrillPitch } from './AnimatedPitch'
import { DrillDetail } from './DrillDetail'
import { Ic } from './Icon'
import { Modal } from './Modal'
import { ageRange } from '../ages'
import { GEAR, GOALS, STRETCH, TIMES, buildSession, playersText, swapDrill, type Ask, type Built, type Gear, type Library } from '../build'
import { useContent } from '../content'
import { allGroups } from '../groups'
import { PHASE_COLOR, useDrills, useT } from '../hooks'
import type { Key } from '../i18n'
import { hasPremium, isLocked, useAccess } from '../premium/access'
import { PaywallModal } from '../premium/Locked'
import { SessionForm } from '../pages/SessionForm'
import { useData, usePrefs } from '../store'
import { PHASES, type Drill, type Phase, type Template } from '../types'

const AGES = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]
const ageOf = (g: string) => (/\d|pro/i.test(g) ? Math.min(18, Math.max(6, ageRange(g)[1])) : 12)
const GEAR_KEY: Record<Gear, Key> = { cones: 'blCones', bibs: 'blBibs', goals: 'blGoals', other: 'blOther' }

/** Asks for the age, goal, time, players and equipment, and puts a session together from the library. */
export function PlanBuilder({ onClose }: { onClose: () => void }) {
  const { t, L, lang } = useT()
  const data = useData()
  const prefs = usePrefs()
  const access = useAccess()
  const drills = useDrills()
  const { benefit } = useContent()
  const kidsOf = (g: string) => data.players.filter((p) => p.group === g).length || 12
  const g0 = prefs.teamGroup && data.groups.includes(prefs.teamGroup) ? prefs.teamGroup : data.groups[0] ?? 'U12'
  const [group, setGroup] = useState(g0)
  const [ask, setAsk] = useState<Ask>({ age: ageOf(g0), goal: 'pass', time: 60, kids: kidsOf(g0), gear: ['cones', 'bibs', 'goals'] })
  const [plan, setPlan] = useState<Built | null>(null)
  const [seen, setSeen] = useState<Set<string>>(new Set())
  const [none, setNone] = useState('')
  const [detail, setDetail] = useState<Drill | null>(null)
  const [saving, setSaving] = useState(false)
  const [pay, setPay] = useState(false)
  const set = (p: Partial<Ask>) => setAsk((a) => ({ ...a, ...p }))
  const premium = hasPremium(access)

  // the group's last two sessions: their drills come up last
  const recent = new Set(data.sessions.filter((s) => s.group === group).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 2).flatMap((s) => PHASES.flatMap((p) => s.phases[p])))
  const lib: Library = { drills: drills.filter((d) => d.custom || !isLocked('drill', d.id, access)), skills: (id) => benefit(id)?.[0], recent }
  const make = () => { setPlan(buildSession({ ...ask, kids: ask.kids || 1 }, lib)); setSeen(new Set()); setNone('') }
  const swap = (p: Phase, i: number) => {
    const old = plan![p][i], next = swapDrill(ask, plan!, p, i, seen, lib)
    if (!next) { setNone(old.id); return }
    setNone('')
    setSeen((s) => new Set(s).add(old.id))
    setPlan({ ...plan!, [p]: plan![p].map((d, k) => (k === i ? next : d)) })
  }
  const goal = GOALS.find((g) => g.id === ask.goal)!
  const all = plan ? PHASES.flatMap((p) => plan[p]) : []
  const total = all.reduce((a, d) => a + d.min, 0) + STRETCH
  const template: Template | null = plan && { id: 'built', source: '', ages: '', group, title: goal.name, focus: goal.name, phases: { warm: plan.warm.map((d) => d.id), main: plan.main.map((d) => d.id), cool: plan.cool.map((d) => d.id) } }

  if (saving && template) return <SessionForm template={template} group={group} notes={t('blStretchNote').replace('{n}', String(STRETCH))} onClose={onClose} />
  return (
    <Modal title={t('blTitle')} onClose={onClose} sheet footer={plan
      ? <><div className="bl-two"><button className="btn ghost" onClick={() => setPlan(null)}>‹ {t('blBack')}</button><button className="btn ghost" onClick={make}>{t('blAgain')}</button></div>{plan.main.length > 0 && <button className="btn" onClick={() => setSaving(true)}>{t('blSave')}</button>}</>
      : <button className="btn" onClick={make}>{t('blMake')}</button>}>
      {!plan ? (
        <div className="form bl-ask">
          <label>{t('group')}<select value={group} onChange={(e) => { const g = e.target.value; setGroup(g); set({ age: ageOf(g), kids: kidsOf(g) }) }}>{allGroups(data.groups).map((g) => <option key={g}>{g}</option>)}</select></label>
          <label>{t('age')}<select value={ask.age} onChange={(e) => set({ age: Number(e.target.value) })}>{AGES.map((a) => <option key={a} value={a}>{a === 18 ? '18+' : `U${a}`}</option>)}</select></label>
          <div className="full"><span className="label">{t('goal')}</span>
            <div className="filters" role="group" aria-label={t('goal')}>{GOALS.map((g) => <button key={g.id} type="button" aria-pressed={ask.goal === g.id} onClick={() => set({ goal: g.id })}>{L(g.name)}</button>)}</div></div>
          <label>{t('blTime')}<select value={ask.time} onChange={(e) => set({ time: Number(e.target.value) })}>{TIMES.map((n) => <option key={n} value={n}>{n} {t('min')}</option>)}</select></label>
          <label>{t('blKids')}<input type="number" inputMode="numeric" min={1} max={60} value={ask.kids || ''} onChange={(e) => set({ kids: Math.min(60, Math.max(0, Math.round(Number(e.target.value)))) })} /></label>
          <div className="full"><span className="label">{t('blGear')}</span>
            <div className="filters" role="group" aria-label={t('blGear')}>{GEAR.map((g) => <button key={g} type="button" aria-pressed={ask.gear.includes(g)} onClick={() => set({ gear: ask.gear.includes(g) ? ask.gear.filter((x) => x !== g) : [...ask.gear, g] })}>{t(GEAR_KEY[g])}</button>)}</div>
            <p className="muted small-note">{t('blGearHint')}</p></div>
          {!premium && <p className="note full">{t('blFree')} <button type="button" className="linkish" onClick={() => setPay(true)}>{t('premiumMore')}</button></p>}
        </div>
      ) : plan.main.length === 0 ? <p className="note">{t('blNothing')}{!premium && <> {t('blFree')} <button className="linkish" onClick={() => setPay(true)}>{t('premiumMore')}</button></>}</p> : (
        <div className="bl-plan">
          <p className="pp-chips"><span className="chip">{group}</span><span className="chip">{L(goal.name)}</span><span className="chip cone">{t('total')}: {total} {t('min')}</span></p>
          {total < ask.time - 10 && <p className="note">{t('blShort').replace('{n}', String(ask.time))}</p>}
          {PHASES.map((p) => plan[p].length > 0 && (
            <div className="phase" key={p}>
              <div className="phase-h"><h3><span className="dot" style={{ background: PHASE_COLOR[p] }} />{t(p)} <span className="muted">{plan[p].reduce((a, d) => a + d.min, 0) + (p === 'cool' ? STRETCH : 0)} {t('min')}</span></h3></div>
              {plan[p].map((d, i) => (
                <div className="drow" key={d.id}>
                  <DrillPitch id={d.id} type={d.dia} maxHeight={44} />
                  <button className="drow-main" onClick={() => setDetail(d)}><div className="n">{L(d.name)}</div><div className="m">{none === d.id ? <b role="status">{t('blNoMore')}</b> : <>{d.players && `${playersText(d.players, lang)} · `}{L(d.equip)}</>}</div></button>
                  <span className="mins">{d.min}′</span>
                  <button className="btn ghost small" onClick={() => swap(p, i)} aria-label={`${t('blSwap')}: ${L(d.name)}`}>{t('blSwap')}</button>
                </div>
              ))}
              {p === 'cool' && <p className="muted small-note"><Ic n="heart" /> {t('blStretchNote').replace('{n}', String(STRETCH))}</p>}
            </div>
          ))}
        </div>
      )}
      {detail && <DrillDetail drill={detail} onClose={() => setDetail(null)} />}
      {pay && <PaywallModal why="plan" onClose={() => setPay(false)} />}
    </Modal>
  )
}
