import { useEffect, useState } from 'react'
import { Ic, EmptyState } from '../components/Icon'
import { useT, useDrills, sessionMinutes, PHASE_COLOR } from '../hooks'
import { update, useData, usePrefs, setPrefs, takeIntent } from '../store'
import { DrillPitch } from '../components/AnimatedPitch'
import { Modal, ConfirmButton } from '../components/Modal'
import { SessionForm } from './SessionForm'
import { PlanBuilder } from '../components/PlanBuilder'
import { DrillDetail } from '../components/DrillDetail'
import { AccessChip, PaywallModal } from '../premium/Locked'
import { hasPremium, isLocked, useAccess } from '../premium/access'
import { RunSession } from '../components/RunSession'
import { SessionPrintButton } from '../components/SessionPrint'
import { sampleData } from '../sample'
import type { AppData } from '../types'

/** Nothing of the coach's own yet (only the default group). */
const isBlank = (d: AppData) => !d.players.length && !d.sessions.length && !d.customDrills.length && !(d.evals ?? []).length && !(d.seasons ?? []).length && d.groups.every((g) => g === 'U12')
import { parse, weekdayIndex } from '../dates'
import { CATEGORIES, PHASES, type Category, type Drill, type Phase, type Template } from '../types'
import { tr } from '../i18n'
import { both, drillRank, rank } from '../search'
import { groupForPlan, playedGroups } from '../groups'
import { BANDS, ageRange, ageText, fitsBand } from '../ages'
import { useContent } from '../content'
import { tokens } from '@/api/tokens'
import { useTgAuth } from '../telegram'
import { DrillsEmpty } from '../components/DrillsEmpty'

export function Plan() {
  const { t, L, days, months } = useT()
  const data = useData()
  const { selected, teamGroup } = usePrefs()
  const drills = useDrills()
  const { plans: TEMPLATES, planAges, ready } = useContent()
  const TEMPLATE_AGES = planAges.filter((a) => TEMPLATES.some((x) => x.ages === a))
  const byId = new Map(drills.map((d) => [d.id, d]))
  const [form, setForm] = useState<'new' | 'edit' | null>(null)
  const [picking, setPicking] = useState<Phase | null>(null)
  const [detail, setDetail] = useState<Drill | null>(null)
  const [running, setRunning] = useState(false)
  const [tplOpen, setTplOpen] = useState(() => takeIntent('templates'))
  const [tq, setTq] = useState('')
  // the list opens on the age of the team, once the coach has one
  const myGroups = playedGroups(data, teamGroup)
  const myAges = () => (myGroups.length ? TEMPLATE_AGES.find((a) => groupForPlan(a, myGroups, true)) ?? '' : '')
  const [tage, setTage] = useState(myAges)
  const [prevTpl, setPrevTpl] = useState('') // back from a plan: the list stays at that plan
  const [building, setBuilding] = useState(() => takeIntent('builder'))
  const openTpl = () => { setTq(''); setTage(myAges()); setPrevTpl(''); setTplOpen(true) }
  const [tpl, setTpl] = useState<Template | null>(null)
  const access = useAccess()
  // /sessions?plan=<id> (a message of the bot) opens that ready plan, ?plan=all the list
  const [asked, setAsked] = useState(() => new URLSearchParams(location.search).get('plan'))
  const tgAuth = useTgAuth()
  useEffect(() => {
    if (!asked || !ready || !access.checked || tgAuth === 'checking') return // signing in: the page reloads with the same address
    const x = TEMPLATES.find((p) => p.id === asked)
    if (!x) setTplOpen(true)
    else if (isLocked('plan', x.id, access) && hasPremium(access)) return // the saved list is from before Premium: the fresh one is on its way
    else if (isLocked('plan', x.id, access)) setPw({ title: L(x.title), why: 'plan' })
    else setTpl(x)
    setAsked(null)
    if (tokens.access) history.replaceState(history.state, '', location.pathname)
  }, [asked, ready, access, tgAuth, TEMPLATES, L])
  const paid = !hasPremium(access)
  const [pw, setPw] = useState<{ title: string; why: 'drill' | 'plan' } | null>(null)
  const dLocked = (d: Drill) => !d.custom && isLocked('drill', d.id, access)
  // drill picker: search by name (uz + ru) or category, plus category chips
  const [pq, setPq] = useState('')
  const [pcat, setPcat] = useState<Category | 'all'>('all')
  const [pband, setPband] = useState('')
  // the picker opens on the session group's age band ("U12" → U11–U12), if the group names an age
  const groupBand = (g: string) => /\d|pro/i.test(g) ? BANDS.find((b) => { const [, z] = ageRange(g); return z >= b.from && z <= b.to })?.id ?? '' : ''
  const openPicker = (p: Phase | null) => { setPq(''); setPcat('all'); setPband(s ? groupBand(s.group) : ''); setPicking(p) }
  const pBand = BANDS.find((b) => b.id === pband)
  // on a phone the chip rows scroll sideways: bring the chosen age band into view
  useEffect(() => {
    if (tplOpen && prevTpl) document.getElementById('tpl-' + prevTpl)?.scrollIntoView({ block: 'center' })
    if (picking || tplOpen) document.querySelectorAll('.modal-tb .filters button[aria-pressed="true"]').forEach((e) => e.scrollIntoView({ block: 'nearest', inline: 'nearest' }))
  }, [picking, tplOpen, prevTpl])
  const pRank = new Map(drills.map((d) => [d, drillRank(pq, d, { uz: tr('uz', d.cat), ru: tr('ru', d.cat) })]))
  const picked = [...drills].filter((d) => (pcat === 'all' || d.cat === pcat) && (!pBand || fitsBand(d.age, pBand)) && pRank.get(d) !== null)
    .sort((a, b) => Number(dLocked(a)) - Number(dLocked(b)) || pRank.get(a)! - pRank.get(b)!)

  const sorted = [...data.sessions].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const s = sorted.find((x) => x.id === selected) ?? sorted[0]
  const fmt = (d: string) => { const x = parse(d); return { d: x.getDate(), m: months[x.getMonth()], w: days[weekdayIndex(x)] } }

  const head = (
    <div className="head">
      <div><h1>{t('plan')}</h1><p className="sub">{t('planSub')}</p></div>
      <div className="row">
        <button className="btn ghost" onClick={() => setBuilding(true)}><Ic n="bulb" />{t('blTitle')}</button>
        <button className="btn ghost" onClick={openTpl}><Ic n="plan" />{t('fromTemplate')}</button>
        <button className="btn" onClick={() => setForm('new')}>+ {t('newS')}</button>
      </div>
    </div>
  )
  // ready plans: search in the title, the focus and the drill names (uz + ru), plus age chips
  const tRank = new Map(tplOpen ? TEMPLATES.map((x) => [x, tq ? rank(tq, both(x.title, x.focus), both(...PHASES.flatMap((p) => x.phases[p]).map((id) => byId.get(id)?.name)), x.ages) : 0]) : [])
  const found = TEMPLATES.filter((x) => (!tage || x.ages === tage) && typeof tRank.get(x) === 'number')
  // without Premium the plans that open stand first, whatever their age
  const isFree = (x: Template) => paid && !isLocked('plan', x.id, access)
  const tplMins = (x: Template) => PHASES.reduce((a, p) => a + x.phases[p].reduce((b, id) => b + (byId.get(id)?.min ?? 0), 0), 0)
  const modals = (
    <>
      {pw && <PaywallModal title={pw.title} why={pw.why} onClose={() => setPw(null)} />}
      {tplOpen && (
        <Modal title={t('templates')} onClose={() => setTplOpen(false)}
          toolbar={<>
            <input className="search" type="search" value={tq} onChange={(e) => setTq(e.target.value)} placeholder={t('searchPlan')} aria-label={t('searchPlan')} />
            <div className="filters" role="group" aria-label={t('age')}>
              <button aria-pressed={tage === ''} onClick={() => setTage('')}>{t('allAgesShort')}</button>
              {TEMPLATE_AGES.map((a) => (
                <button key={a} aria-pressed={tage === a} onClick={() => setTage(a)}>{a === 'Pro' ? t('proBand') : a}</button>
              ))}
            </div>
          </>}>
          <p className="sub" style={{ margin: 0 }}>{t('templatesSub')}</p>
          {[...(paid ? ['free'] : []), ...TEMPLATE_AGES].map((age) => ({ age, list: found.filter((x) => (age === 'free' ? isFree(x) : x.ages === age && !isFree(x))) })).filter((g) => g.list.length).map(({ age, list }) => (
            <div key={age} className="list">
              <h3 className="label">{age === 'free' ? t('freeL') : age === 'Pro' ? t('proAges') : `${age} ${t('ages')}`}</h3>
              {list.sort((a, b) => Number(isLocked('plan', a.id, access)) - Number(isLocked('plan', b.id, access)) || tRank.get(a)! - tRank.get(b)!).map((x) => (
                <button key={x.id} id={'tpl-' + x.id} className="pick tpl" onClick={() => { if (isLocked('plan', x.id, access)) { setPw({ title: L(x.title), why: 'plan' }); return } setTpl(x); setTplOpen(false); setPrevTpl(x.id) }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <b>{L(x.title)}</b>
                    <div className="m">{L(x.focus)}</div>
                  </div>
                  {paid && <AccessChip locked={isLocked('plan', x.id, access)} />}
                  {x.phases.warm.length + x.phases.main.length + x.phases.cool.length > 0 && <span className="chip cone">{tplMins(x)} {t('min')}</span>}
                </button>
              ))}
            </div>
          ))}
          {found.length === 0 && <DrillsEmpty plans onClear={() => { setTq(''); setTage('') }} />}
          <div className="row"><button className="btn ghost" onClick={() => setTplOpen(false)}>{t('close')}</button></div>
        </Modal>
      )}
      {building && <PlanBuilder onClose={() => setBuilding(false)} />}
      {tpl && <SessionForm template={tpl} onClose={() => setTpl(null)} onBack={() => { setTpl(null); setTplOpen(true) }} />}
    </>
  )

  if (!s) return (
    <>
      {head}
      <div className="panel">
        <EmptyState icon="plan" title={t('esPlanT')} text={t('noPlanYet')}>
          <button className="btn" onClick={() => setBuilding(true)}><Ic n="bulb" />{t('blTitle')}</button>
          <button className="btn ghost" onClick={openTpl}><Ic n="plan" />{t('fromTemplate')}</button>
          <button className="btn ghost" onClick={() => setForm('new')}>+ {t('newS')}</button>
          {/* the sample syncs, so it is offered only to a coach with no players or sessions yet, and asks first; the profile, favourites, matches and fees stay */}
          {isBlank(data) && <ConfirmButton label={t('loadSample')} confirmLabel={t('loadSampleYes')} onConfirm={() => update((d) => (isBlank(d) ? { ...d, ...sampleData() } : d))} />}
        </EmptyState>
      </div>
      {form && <SessionForm onClose={() => setForm(null)} />}
      {modals}
    </>
  )

  const total = sessionMinutes(s, drills)
  const came = Object.entries(s.att).filter(([id, v]) => v && data.players.some((p) => p.id === id)).length // removed players keep their old att entries
  const groupSize = data.players.filter((p) => p.group === s.group).length
  const f = fmt(s.date)
  const editPhase = (p: Phase, fn: (ids: string[]) => string[]) =>
    update((d) => ({ ...d, sessions: d.sessions.map((x) => (x.id === s.id ? { ...x, phases: { ...x.phases, [p]: fn(x.phases[p]) } } : x)) }))

  return (
    <>
      {head}
      <div className="grid2">
        <div className="list">
          {sorted.map((x) => {
            const g = fmt(x.date)
            return (
              <button key={x.id} className="sess" aria-current={x.id === s.id} onClick={() => setPrefs({ selected: x.id })}>
                <div className="date"><b>{g.d}</b><span>{g.m}</span></div>
                <div><div className="t">{x.goal}</div><div className="m">{g.w}, {x.time} · {x.group} · {sessionMinutes(x, drills)} {t('min')}</div></div>
              </button>
            )
          })}
        </div>
        <div className="panel">
          <div className="head">
            <div>
              <h2>{s.goal}</h2>
              <div className="meta" style={{ marginTop: 8 }}>
                <span className="chip">{f.w}, {f.d} {f.m} · {s.time}</span>
                <span className="chip">{t('group')}: {s.group}</span>
                <span className="chip cone">{t('total')}: {total} {t('min')}</span>
                {came > 0 && <span className="chip">{came}/{groupSize} {t('present')}</span>}
              </div>
              {s.notes && <p className="sub">{s.notes}</p>}
              {s.tasks && <p className="sub pre"><b>{t('kTasks')}:</b> {s.tasks}</p>}
              {(s.place || s.equip) && <p className="sub">{[s.place, s.equip].filter(Boolean).join(' · ')}</p>}
            </div>
            <div className="row">
              {total > 0 && <button className="btn small cone-btn" onClick={() => setRunning(true)}>▶ {t('start')}</button>}
              {total > 0 && <SessionPrintButton session={s} byId={byId} />}
              <button className="btn ghost small" onClick={() => setForm('edit')}>{t('edit')}</button>
              <ConfirmButton label={t('del')} confirmLabel={t('yes')} onConfirm={() => update((d) => ({ ...d, sessions: d.sessions.filter((x) => x.id !== s.id) }))} />
            </div>
          </div>
          <div className="bar">
            {total > 0 && PHASES.map((p) => {
              const m = s.phases[p].reduce((a, id) => a + (byId.get(id)?.min ?? 0), 0)
              return <i key={p} style={{ width: `${(m / total) * 100}%`, background: PHASE_COLOR[p] }} title={`${t(p)} ${m}`} />
            })}
          </div>
          {PHASES.map((p) => {
            const m = s.phases[p].reduce((a, id) => a + (byId.get(id)?.min ?? 0), 0)
            return (
              <div className="phase" key={p}>
                <div className="phase-h">
                  <h3><span className="dot" style={{ background: PHASE_COLOR[p] }} />{t(p)} <span className="muted">{m} {t('min')}</span></h3>
                  <button className="btn ghost small" onClick={() => openPicker(p)}>+ {t('add')}</button>
                </div>
                {s.phases[p].length === 0 && <div className="empty">{t('empty')}</div>}
                {s.phases[p].map((id, i) => {
                  const d = byId.get(id)
                  if (!d) return null
                  return (
                    <div className="drow" key={id + i}>
                      <DrillPitch id={d.id} type={d.dia} maxHeight={44} />
                      <button className="drow-main" onClick={() => setDetail(d)}><div className="n">{L(d.name)}</div><div className="m">{t(d.cat)} · {L(d.equip)}</div></button>
                      <span className="mins">{d.min}′</span>
                      <button className="x" aria-label={t('del')} onClick={() => editPhase(p, (ids) => ids.filter((_, j) => j !== i))}>×</button>
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>
      {form && <SessionForm session={form === 'edit' ? s : undefined} onClose={() => setForm(null)} />}
      {detail && <DrillDetail drill={detail} onClose={() => setDetail(null)} />}
      {running && <RunSession session={s} onClose={() => setRunning(false)} />}
      {modals}
      {picking && (
        <Modal title={`${t('choose')} · ${t(picking)}`} onClose={() => setPicking(null)}
          toolbar={<>
            <input className="search" type="search" value={pq} onChange={(e) => setPq(e.target.value)} placeholder={t('searchDrill')} aria-label={t('searchDrill')}
              autoFocus={typeof matchMedia === 'function' && matchMedia('(pointer: fine)').matches} />
            <div className="filters" role="group">
              {(['all', ...CATEGORIES] as const).map((c) => (
                <button key={c} aria-pressed={pcat === c} onClick={() => setPcat(c)}>{t(c)}</button>
              ))}
            </div>
            <div className="filters" role="group" aria-label={t('age')}>
              <button aria-pressed={pband === ''} onClick={() => setPband('')}>{t('allAgesShort')}</button>
              {BANDS.map((b) => (
                <button key={b.id} aria-pressed={pband === b.id} onClick={() => setPband(b.id)}>{b.id === 'pro' ? t('proBand') : b.label}</button>
              ))}
            </div>
          </>}>
          <div className="list">
            {picked.map((d) => (
              <button key={d.id} className="pick" onClick={() => { if (dLocked(d)) { setPw({ title: L(d.name), why: 'drill' }); return } editPhase(picking, (ids) => [...ids, d.id]); setPicking(null) }}>
                <div style={{ width: 70, flex: 'none' }}><DrillPitch id={d.id} type={d.dia} maxHeight={40} /></div>
                <div style={{ flex: 1 }}><b>{L(d.name)}</b><div className="m">{t(d.cat)} · {ageText(d.age, t('proAges'))} · {d.min} {t('min')}</div></div>
                {paid && !d.custom && <AccessChip locked={dLocked(d)} />}
              </button>
            ))}
          </div>
          {picked.length === 0 && (
            <DrillsEmpty onClear={() => { setPq(''); setPcat('all'); setPband('') }} />
          )}
          <div className="row"><button className="btn ghost" onClick={() => setPicking(null)}>{t('cancel')}</button></div>
        </Modal>
      )}
    </>
  )
}
