import { useState } from 'react'
import { Ic, EmptyState } from '../components/Icon'
import { useT, useDrills, sessionMinutes } from '../hooks'
import { update, useData, usePrefs, setPrefs } from '../store'
import { useProfile } from '../profile'
import { useSync } from '../sync'
import { openAccount } from '../premium/Locked'
import { useContent } from '../content'
import { CoachAvatar, ProfileForm, ROLE_KEY } from '../components/ProfileForm'
import { DrillPitch } from '../components/AnimatedPitch'
import { DrillDetail } from '../components/DrillDetail'
import { DrillForm } from '../components/DrillForm'
import { Board } from '../components/Board'
import { ConfirmButton } from '../components/Modal'
import { SessionPrintButton } from '../components/SessionPrint'
import { PaywallModal } from '../premium/Locked'
import { SessionForm } from './SessionForm'
import { iso, parse, uid, weekdayIndex } from '../dates'
import { PHASES, type Drill, type Session } from '../types'

type View = 'anim' | 'mine' | 'fav' | 'sess'

/** The coach's own page: profile card, account state, and their library (animations, drills, saved drills, sessions with konspekts). */
export function Profile() {
  const { t, L, days, months } = useT()
  const p = useProfile()
  const data = useData()
  const drills = useDrills()
  const byId = new Map(drills.map((d) => [d.id, d]))
  const { email, status } = useSync()
  const { meView } = usePrefs()
  const { locked } = useContent()
  const view: View = meView ?? 'anim'
  const setView = (v: View) => setPrefs({ meView: v })

  const [editing, setEditing] = useState(false)
  const [board, setBoard] = useState<{ drill?: Drill } | null>(null)
  const [adding, setAdding] = useState(false)
  const [detail, setDetail] = useState<Drill | null>(null)
  const [newSess, setNewSess] = useState(false)
  const [pw, setPw] = useState<Drill | null>(null)

  const anims = data.customDrills.filter((d) => !!d.scene)
  const mine = data.customDrills.filter((d) => !d.scene)
  const favIds = data.favorites ?? []
  const favs = favIds.map((id) => byId.get(id)).filter((d): d is Drill => !!d)
  const sessions = [...data.sessions].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))
  const year = new Date().getFullYear()
  const exp = p.since ? year - p.since : 0
  const filled = !!(p.name || p.photo || p.club)

  const saveBoard = (scene: NonNullable<Drill['scene']>, name: string) => {
    const old = board?.drill
    if (old) {
      update((x) => ({ ...x, customDrills: x.customDrills.map((y) => (y.id === old.id ? { ...y, scene, name: { uz: name, ru: name } } : y)) }))
    } else {
      const both = { uz: name, ru: name }
      const d: Drill = { id: uid(), cat: 'tact', dia: 'smallgame', age: p.ages || 'U8–U17', min: 10, name: both, desc: { uz: '', ru: '' }, equip: { uz: '—', ru: '—' }, points: [], custom: true, scene }
      update((x) => ({ ...x, customDrills: [d, ...x.customDrills] }))
    }
    setBoard(null); setView('anim')
  }
  const delDrill = (d: Drill) => update((x) => ({ ...x, customDrills: x.customDrills.filter((y) => y.id !== d.id), favorites: (x.favorites ?? []).filter((id) => id !== d.id) }))
  const openDrill = (d: Drill) => (!d.custom && locked(d.id) ? setPw(d) : setDetail(d))

  const tabs: { v: View; n: number; label: string; icon: string }[] = [
    { v: 'anim', n: anims.length, label: t('meAnims'), icon: 'move' },
    { v: 'mine', n: mine.length, label: t('meDrills'), icon: 'edit' },
    { v: 'fav', n: favs.length, label: t('meFavs'), icon: 'star' },
    { v: 'sess', n: sessions.length, label: t('meSess'), icon: 'file' },
  ]

  const drillCard = (d: Drill, actions: React.ReactNode) => (
    <article className="card me-card" key={d.id}>
      <button className="card-open" onClick={() => openDrill(d)} aria-label={L(d.name)}><DrillPitch id={d.id} type={d.dia} maxHeight={120} /><span className="play-badge" aria-hidden="true">▶</span></button>
      <div className="b">
        <button className="n link" onClick={() => openDrill(d)}>{L(d.name) || '—'}</button>
        <p className="muted small">{t(d.cat)} · {d.min} {t('min')}{d.scene ? ` · ${d.scene.steps} ${t('bSt')}` : ''}</p>
        <div className="me-act">{actions}</div>
      </div>
    </article>
  )

  const sessRow = (s: Session) => {
    const d = parse(s.date)
    const mins = sessionMinutes(s, drills)
    const n = PHASES.reduce((a, ph) => a + s.phases[ph].length, 0)
    return (
      <div className="me-sess" key={s.id}>
        <div className="date"><b>{d.getDate()}</b><span>{months[d.getMonth()]}</span></div>
        <button className="me-sess-main" onClick={() => setPrefs({ selected: s.id, tab: 'plan' })}>
          <span className="t">{s.goal || '—'}</span>
          <span className="m">{days[weekdayIndex(d)]}, {s.time} · {s.group} · {n} {t('drillsShort')} · {mins} {t('min')}</span>
        </button>
        <div className="me-sess-act">
          {mins > 0
            ? <SessionPrintButton session={s} byId={byId} />
            : <button className="btn ghost small" title={t('meNoKonspekt')} onClick={() => setPrefs({ selected: s.id, tab: 'plan' })}>+ {t('meAddDrills')}</button>}
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="head">
        <div><h1>{t('meTitle')}</h1><p className="sub">{t('meSub')}</p></div>
      </div>

      <section className="me-hero">
        <button className="me-photo" onClick={() => setEditing(true)} aria-label={t('editProfile')}><CoachAvatar p={p} size={104} /><span className="me-cam"><Ic n="edit" /></span></button>
        <div className="me-info">
          <h2>{p.name || t('coach')}</h2>
          <p className="me-line">{[p.role ? t(ROLE_KEY[p.role]) : '', p.club, p.city].filter(Boolean).join(' · ') || <span className="muted">{t('meFill')}</span>}</p>
          <div className="meta">
            {p.licence && <span className="chip lic"><Ic n="check" />{t('meLicence')}: {p.licence}</span>}
            {exp > 0 && <span className="chip">{exp} {t('meExp')}</span>}
            {p.ages && <span className="chip">{p.ages}</span>}
            {p.telegram && <a className="chip" href={`https://t.me/${p.telegram.replace(/^@/, '')}`} target="_blank" rel="noreferrer"><Ic n="send" />{p.telegram}</a>}
            {p.phone && <a className="chip" href={`tel:${p.phone.replace(/[^+\d]/g, '')}`}>{p.phone}</a>}
          </div>
          {p.about && <p className="me-about">{p.about}</p>}
          <div className="row">
            <button className={'btn small' + (filled ? ' ghost' : '')} onClick={() => setEditing(true)}><Ic n="edit" />{filled ? t('editProfile') : t('meFillBtn')}</button>
          </div>
        </div>
        <div className={'me-acct' + (email ? ' ok' : '')}>
          {email ? (
            <>
              <p><span className={'sdot s-' + status} /> <b>{t('meCloud')}</b></p>
              <p className="muted small">{email}</p>
              <button className="btn ghost small" onClick={openAccount}><Ic n="gear" />{t('meAccount')}</button>
            </>
          ) : (
            <>
              <p className="small">{t('meLocal')}</p>
              <button className="btn small" onClick={openAccount}><Ic n="user" />{t('signUp')} / {t('signIn')}</button>
            </>
          )}
        </div>
      </section>

      <div className="me-stats" role="group">
        {tabs.map((x) => (
          <button key={x.v} aria-pressed={view === x.v} onClick={() => setView(x.v)}>
            <Ic n={x.icon} /><b>{x.n}</b><span>{x.label}</span>
          </button>
        ))}
      </div>

      {view === 'anim' && (
        <section className="me-sec">
          <div className="hm-sec"><h2>{t('meAnims')}</h2><button className="btn small" onClick={() => setBoard({})}><Ic n="edit" />{t('meNewAnim')}</button></div>
          {anims.length === 0
            ? <EmptyState icon="move" title={t('esAnimT')} text={t('esAnim')}><button className="btn" onClick={() => setBoard({})}><Ic n="edit" />{t('board')}</button></EmptyState>
            : <div className="cards">{anims.map((d) => drillCard(d, <>
                <button className="btn ghost small" onClick={() => setDetail(d)}>▶ {t('meView')}</button>
                <button className="btn ghost small" title={t('meEditBoard')} onClick={() => setBoard({ drill: d })}><Ic n="edit" />{t('edit')}</button>
                <ConfirmButton label={t('del')} confirmLabel={t('yes')} onConfirm={() => delDrill(d)} />
              </>))}</div>}
        </section>
      )}

      {view === 'mine' && (
        <section className="me-sec">
          <div className="hm-sec"><h2>{t('meDrills')}</h2><button className="btn small" onClick={() => setAdding(true)}>+ {t('own')}</button></div>
          {mine.length === 0
            ? <EmptyState icon="edit" title={t('esMineT')} text={t('esMine')}>
                <button className="btn" onClick={() => setAdding(true)}>+ {t('own')}</button>
                <button className="btn ghost" onClick={() => setBoard({})}><Ic n="edit" />{t('board')}</button>
              </EmptyState>
            : <div className="cards">{mine.map((d) => drillCard(d, <>
                <button className="btn ghost small" onClick={() => setDetail(d)}>{t('meView')}</button>
                <ConfirmButton label={t('del')} confirmLabel={t('yes')} onConfirm={() => delDrill(d)} />
              </>))}</div>}
        </section>
      )}

      {view === 'fav' && (
        <section className="me-sec">
          <div className="hm-sec"><h2>{t('meFavs')}</h2><button className="link" onClick={() => setPrefs({ tab: 'drills' })}>{t('base')} ›</button></div>
          {favs.length === 0
            ? <EmptyState icon="star" title={t('esFavT')} text={t('esFavMe')}><button className="btn ghost" onClick={() => setPrefs({ tab: 'drills' })}>{t('toBase')}</button></EmptyState>
            : <div className="cards">{favs.map((d) => drillCard(d, <>
                <button className="btn ghost small" onClick={() => openDrill(d)}>{t('meView')}</button>
                <button className="btn ghost small" onClick={() => update((x) => ({ ...x, favorites: (x.favorites ?? []).filter((id) => id !== d.id) }))}><Ic n="star" />{t('del')}</button>
              </>))}</div>}
        </section>
      )}

      {view === 'sess' && (
        <section className="me-sec">
          <div className="hm-sec"><h2>{t('meSess')}</h2><button className="btn small" onClick={() => setNewSess(true)}><Ic n="file" />{t('meNewKonspekt')}</button></div>
          {sessions.length === 0
            ? <EmptyState icon="file" title={t('esPlanT')} text={t('esSess')}><button className="btn" onClick={() => setNewSess(true)}><Ic n="file" />{t('meNewKonspekt')}</button></EmptyState>
            : <div className="list">{sessions.map(sessRow)}</div>}
        </section>
      )}

      {editing && <ProfileForm onClose={() => setEditing(false)} />}
      {board && <Board initial={board.drill?.scene} name={board.drill ? L(board.drill.name) : ''} onClose={() => setBoard(null)} onSave={saveBoard} />}
      {adding && <DrillForm onClose={() => setAdding(false)} />}
      {detail && <DrillDetail drill={detail} onClose={() => setDetail(null)} />}
      {newSess && <SessionForm defaultDate={iso(new Date())} onClose={() => setNewSess(false)} />}
      {pw && <PaywallModal title={L(pw.name)} why="drill" onClose={() => setPw(null)} />}
    </>
  )
}
