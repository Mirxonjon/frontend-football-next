import { useState } from 'react'
import { Ic } from './Icon'
import { Modal } from './Modal'
import { Boundary } from './Boundary'
import { DrillViews } from './AnimatedPitch'
import { LineKey } from './BookPitch'
import { Video } from './Video'
import { sceneOf } from '../scene-of'
import { useT } from '../hooks'
import { update, useData } from '../store'
import { parse, iso } from '../dates'
import { PHASES, type Drill, type Phase } from '../types'
import { useContent } from '../content'
import { SKILLS } from '../skills'
import { ageText } from '../ages'
import { playersText } from '../build'
import { DrillForm } from './DrillForm'
import { DrillShare } from './DrillShare'
import { PaywallBody } from '../premium/Locked'
import { SOURCE_LINKS } from '../sources'

export function DrillDetail({ drill: drill0, onClose, top }: { drill: Drill; onClose: () => void; top?: React.ReactNode }) {
  const { t, L, months, lang } = useT()
  const data = useData()
  // a drill the coach edits here shows its new version at once
  const drill = data.customDrills.find((x) => x.id === drill0.id) ?? drill0
  const { benefit, sources: SOURCES, locked } = useContent()
  const ben = benefit(drill.id)
  const fav = (data.favorites ?? []).includes(drill.id)
  const upcoming = [...data.sessions].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  // preselect the nearest session from today on; with none ahead, the latest past one
  const [sid, setSid] = useState(() => {
    const today = iso(new Date())
    return (upcoming.find((x) => x.date >= today) ?? upcoming[upcoming.length - 1])?.id ?? ''
  })
  const [phase, setPhase] = useState<Phase>('main')
  const [added, setAdded] = useState(false)
  const [editing, setEditing] = useState(false)
  const [picking, setPicking] = useState(false)

  const toggleFav = () => update((d) => {
    const f = d.favorites ?? []
    return { ...d, favorites: f.includes(drill.id) ? f.filter((x) => x !== drill.id) : [...f, drill.id] }
  })
  const add = () => {
    update((d) => ({ ...d, sessions: d.sessions.map((s) => (s.id === sid ? { ...s, phases: { ...s.phases, [phase]: [...s.phases[phase], drill.id] } } : s)) }))
    setAdded(true)
  }

  if (!drill.custom && locked(drill.id)) {
    return <Modal title={L(drill.name)} onClose={onClose} sheet>{top}<PaywallBody why="drill" /></Modal>
  }

  const footer = (
    <>
      {picking && upcoming.length > 0 && (
        <div className="dd-pick">
          <select className="sel" id="dd-session" aria-label={t('session')} value={sid} onChange={(e) => { setSid(e.target.value); setAdded(false) }}>
            {upcoming.map((s) => { const d = parse(s.date); return <option key={s.id} value={s.id}>{d.getDate()} {months[d.getMonth()]} · {s.group} · {s.goal}</option> })}
          </select>
          <select className="sel" id="dd-phase" aria-label={t('cat')} value={phase} onChange={(e) => { setPhase(e.target.value as Phase); setAdded(false) }}>
            {PHASES.map((p) => <option key={p} value={p}>{t(p)}</option>)}
          </select>
        </div>
      )}
      <div className="dd-bar">
        <button className={'star' + (fav ? ' on' : '')} onClick={toggleFav} aria-pressed={fav} aria-label={t('favs')} title={t('favs')}>{fav ? '★' : '☆'}</button>
        {drill.custom && <button className="btn ghost" onClick={() => setEditing(true)}><Ic n="edit" />{t('edit')}</button>}
        {upcoming.length > 0 ? (
          picking
            ? <button className="btn grow" onClick={add} disabled={added}>{added ? '✓ ' + t('added') : '+ ' + t('addTo')}</button>
            : <button className="btn grow" onClick={() => setPicking(true)}>+ {t('addTo')}</button>
        ) : <button className="btn ghost grow" onClick={onClose}>{t('close')}</button>}
      </div>
    </>
  )

  return (
    <Modal title={L(drill.name)} onClose={onClose} sheet footer={footer}>
      {top}
      <div className="meta">
        <span className="chip">{t(drill.cat)}</span>
        <span className="chip">{ageText(drill.age, t('proAges'))}</span>
        <span className="chip cone">{drill.min} {t('min')}</span>
        {drill.players && <span className="chip">{t('playersCount')}: {playersText(drill.players, lang)}</span>}
      </div>
      <DrillViews id={drill.id} type={drill.dia} />
      {drill.video && <Video url={drill.video} />}
      {drill.source && SOURCE_LINKS[drill.source] && (
        <a className="btn ghost src-link" href={SOURCE_LINKS[drill.source]} target="_blank" rel="noopener noreferrer"><Ic n="link" />{t('openFifa')}</a>
      )}
      {sceneOf(drill.id) && <Boundary fallback={null}><LineKey scene={sceneOf(drill.id)!} label={(k) => t(({ run: 'kRun', drib: 'kDrib', pass: 'kPass', shot: 'kShot', lob: 'kLob' } as const)[k])} /></Boundary>}
      {L(drill.desc) && <p className="lead">{L(drill.desc)}</p>}
      {ben && (
        <div className="benefit">
          <h3 className="label"><Ic n="bulb" />{t('why')}</h3>
          <p>{lang === 'ru' ? ben[2] : ben[1]}</p>
          <div className="skills"><span className="skills-l">{t('develops')}:</span>{ben[0].filter((k) => SKILLS[k]).map((k) => <span key={k} className="skill">{SKILLS[k][lang === 'ru' ? 1 : 0]}</span>)}</div>
        </div>
      )}
      {drill.points && drill.points.length > 0 && (
        <div>
          <h3 className="label">{t('points')}</h3>
          <ul className="points">{drill.points.map((p, i) => <li key={i}>{L(p)}</li>)}</ul>
        </div>
      )}
      <p className="sub"><b>{t('equip')}:</b> {L(drill.equip)}</p>
      {drill.source && SOURCES[drill.source] && (
        <p className="source"><Ic n="book" />{t('source')}: {SOURCES[drill.source].author}, «{SOURCES[drill.source].title}»</p>
      )}
      <DrillShare drill={drill} />
      {editing && <DrillForm drill={drill} onClose={() => setEditing(false)} />}
    </Modal>
  )
}
