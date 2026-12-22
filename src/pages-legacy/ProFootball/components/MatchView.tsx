import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Avatar } from './Avatar'
import { Ic } from './Icon'
import { MatchForm } from './MatchForm'
import { ParentButton } from './ParentSend'
import { MatchPitch, SizePick } from './MatchPitch'
import { ConfirmButton, Modal } from './Modal'
import { useBackClose } from '../back'
import { parse, uid } from '../dates'
import { useT, useWakeLock } from '../hooks'
import type { Key } from '../i18n'
import { autoLineup, clockSec, endMin, minuteNow, playThrough, resize, scoreOf, shapesOf, totalMin, unfit } from '../match'
import { pdfName, sheetToImage, sheetToPdf } from '../pdf'
import { hasPremium, useAccess } from '../premium/access'
import { PaywallModal } from '../premium/Locked'
import { setPrefs, update, useData } from '../store'
import type { Match, MatchEvent, Player } from '../types'

type Tab = 'line' | 'play' | 'rep'
type Put = (fn: (m: Match) => Match) => void
interface Ctx { m: Match; put: Put; byId: Map<string, Player>; squad: Player[] }

export const KIND: Record<Match['kind'], Key> = { friendly: 'mtFriendly', league: 'mtLeague', cup: 'mtCup' }
const who = (p?: Player) => (p ? `${p.num}. ${p.name}` : '—')

/** One match: line-up before it, stopwatch and events during it, score, minutes and notes after it. */
export function MatchView({ match: m, onBack }: { match: Match; onBack: () => void }) {
  const { t, months } = useT()
  const data = useData()
  const access = useAccess()
  useBackClose(onBack)
  const [tab, setTab] = useState<Tab>(m.done ? 'rep' : m.clock ? 'play' : 'line')
  const [edit, setEdit] = useState(false)
  const [pay, setPay] = useState(false)
  const [file, setFile] = useState<'pdf' | 'img' | null>(null)
  useEffect(() => { window.scrollTo({ top: 0 }) }, [])

  const put: Put = (fn) => update((d) => ({ ...d, matches: (d.matches ?? []).map((x) => (x.id === m.id ? fn(x) : x)) }))
  const byId = new Map(data.players.map((p) => [p.id, p]))
  const named = new Set([...m.lineup, ...m.events.flatMap((e) => (e.t === 'sub' ? [e.p, e.a] : []))])
  // the group's players, plus anyone in the line-up who has moved to another group since
  const squad = data.players.filter((p) => p.group === m.group || named.has(p.id)).sort((a, b) => a.num - b.num || a.name.localeCompare(b.name))
  const ctx: Ctx = { m, put, byId, squad }
  const d = parse(m.date)
  const [us, them] = scoreOf(m)
  const save = (kind: 'pdf' | 'img') => (hasPremium(access) ? setFile(kind) : setPay(true))
  const fileBtn = (kind: 'pdf' | 'img') => <button className="btn ghost small" disabled={!!file} onClick={() => save(kind)}><Ic n={kind === 'pdf' ? 'file' : 'download'} />{t(kind === 'pdf' ? 'mtPdf' : 'mtImg')}{!hasPremium(access) && <Ic n="lock" />}</button>

  return (
    <div className="pp mt">
      <div className="pp-bar">
        <button className="btn ghost small" onClick={onBack}>‹ {t('mtTab')}</button>
        <div className="pp-actions">
          <button className="btn ghost small" onClick={() => setEdit(true)}><Ic n="edit" />{t('edit')}</button>
        </div>
      </div>
      <header className="mt-head">
        <h1>{m.home ? <>{m.group} – {m.rival}</> : <>{m.rival} – {m.group}</>}</h1>
        <p className="pp-chips">
          {(m.done || m.clock) && <span className="chip"><b>{m.home ? `${us}:${them}` : `${them}:${us}`}</b></span>}
          <span className="chip">{d.getDate()} {months[d.getMonth()]}{m.time && `, ${m.time}`}</span>
          <span className="chip">{t(KIND[m.kind])}</span>
          <span className="chip">{t(m.home ? 'mtHome' : 'mtAway')}{m.place && `, ${m.place}`}</span>
          <span className="chip">{m.size}×{m.size}, {m.periods}×{m.len} {t('min')}</span>
        </p>
      </header>
      <div className="libtabs pp-tabs" role="group">
        {([['line', 'mtLineup'], ['play', 'mtPlay'], ['rep', 'mtReport']] as [Tab, Key][]).map(([k, l]) => <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>{t(l)}</button>)}
      </div>
      {tab === 'line' && <Lineup {...ctx} picture={fileBtn('img')} />}
      {tab === 'play' && <Play {...ctx} onDone={() => setTab('rep')} />}
      {tab === 'rep' && <Report {...ctx} pdf={fileBtn('pdf')} onReopen={() => setTab('play')} />}
      <div className="row"><ConfirmButton label={t('mtDelete')} confirmLabel={t('yes')} onConfirm={() => { update((x) => ({ ...x, matches: (x.matches ?? []).filter((y) => y.id !== m.id) })); onBack() }} /></div>
      {edit && <MatchForm match={m} group={m.group} onClose={() => setEdit(false)} />}
      {pay && <PaywallModal why="generic" title={t('mtMatch')} onClose={() => setPay(false)} />}
      {file && <MatchFile {...ctx} kind={file} onDone={() => setFile(null)} />}
    </div>
  )
}

/* ---------- before: line-up ---------- */
function Lineup({ m, put, byId, squad, picture }: Ctx & { picture: React.ReactNode }) {
  const { t } = useT()
  const data = useData()
  const [at, setAt] = useState<number | null>(null)
  const ill = (pid: string) => unfit(data.sessions, pid, m.date)
  const out = new Set(m.out ?? [])
  const starts = new Set(m.lineup)
  const bench = squad.filter((p) => !starts.has(p.id) && !out.has(p.id))
  const absent = squad.filter((p) => out.has(p.id) && !starts.has(p.id))
  const risky = squad.filter((p) => starts.has(p.id) && ill(p.id))
  const missing = m.size - squad.filter((p) => !out.has(p.id) || starts.has(p.id)).length
  const place = (i: number, pid: string | null) => {
    put((x) => {
      const lineup = Array.from({ length: x.size }, (_, k) => x.lineup[k] ?? null)
      const from = pid ? lineup.indexOf(pid) : -1
      if (from >= 0) lineup[from] = lineup[i] // two starters swap places
      lineup[i] = pid
      return { ...x, lineup, out: (x.out ?? []).filter((id) => id !== pid) }
    })
    setAt(null)
  }
  const setOut = (pid: string, on: boolean) => put((x) => ({ ...x, out: on ? [...(x.out ?? []), pid] : (x.out ?? []).filter((id) => id !== pid) }))
  const note = (p: Player) => { const u = ill(p.id); return u && <span className="chip bad">{t(`mtUnfit_${u}`)}</span> }
  return (
    <>
    {/* once the clock has run, only "Edit" changes the format: no slips in the middle of a match */}
    {!m.clock && !m.done && <SizePick value={m.size} onPick={(size) => put((x) => resize(x, size))} />}
    {!m.done && missing > 0 && <p className="note" role="status">{t('mtMissing').replace('{n}', String(missing))}</p>}
    <div className="mt-grid">
      <MatchPitch id="mtl" shape={m.formation} slots={m.lineup} players={byId} onPlace={setAt} sel={at} warn={(id) => !!ill(id)} />
      <div className="panel">
        <div className="row mt-tools">
          <label className="inline">{t('mtShape')}
            <select className="sel" value={m.formation} onChange={(e) => put((x) => ({ ...x, formation: e.target.value }))}>
              {shapesOf(m.size).map((f) => <option key={f}>{f}</option>)}
            </select>
          </label>
          <button className="btn ghost small" onClick={() => put((x) => ({ ...x, lineup: autoLineup(x.formation, squad.filter((p) => !out.has(p.id) && !ill(p.id))) }))}>{t('mtAuto')}</button>
        </div>
        <p className="muted small-note">{t('mtTapPlace')}</p>
        <div className="row mt-tools">{picture}
          {!m.done && <ParentButton label={t('prMatch')} players={squad} news={() => ({ type: 'match', ref: m.id, date: m.date, rival: m.rival, ...(m.time ? { time: m.time } : {}), ...(m.place ? { place: m.place } : {}), items: squad.filter((p) => !out.has(p.id)).map((p) => ({ player: p.id })) })} />}</div>
        {risky.length > 0 && <p className="note" role="alert">{t('mtUnfitWarn')} <b>{risky.map((p) => p.name).join(', ')}</b></p>}
        <section>
          <h3>{t('mtBench')} <small className="muted">{bench.length}</small></h3>
          <ul className="att-list">
            {bench.map((p) => <li key={p.id} className="mt-row"><Avatar p={p} size={32} /><span>{who(p)} {note(p)}</span><button className="btn ghost small" onClick={() => setOut(p.id, true)}>{t('mtOut')}</button></li>)}
          </ul>
          {!bench.length && <p className="muted">{t('mtNobody')}</p>}
        </section>
        {absent.length > 0 && (
          <section>
            <h3>{t('mtOut')} <small className="muted">{absent.length}</small></h3>
            <ul className="att-list">
              {absent.map((p) => <li key={p.id} className="mt-row"><Avatar p={p} size={32} /><span>{who(p)} {note(p)}</span><button className="btn ghost small" onClick={() => setOut(p.id, false)}>{t('mtOutUndo')}</button></li>)}
            </ul>
          </section>
        )}
      </div>
      {at !== null && (
        <PlayerPick title={m.lineup[at] ? who(byId.get(m.lineup[at]!)) : t('mtEmptyPlace')} list={[...bench, ...squad.filter((p) => starts.has(p.id) && p.id !== m.lineup[at])]}
          note={(p) => note(p) || (starts.has(p.id) && <span className="chip">{t('mtOnPitch')}</span>)} none={m.lineup[at] ? t('mtFree') : undefined} onPick={(pid) => place(at, pid)} onClose={() => setAt(null)} />
      )}
    </div>
    </>
  )
}

/** A list of players to tap; `none` adds a "nobody" button. */
function PlayerPick({ title, list, none, note, onPick, onClose }: { title: string; list: Player[]; none?: string; note?: (p: Player) => React.ReactNode; onPick: (pid: string | null) => void; onClose: () => void }) {
  return (
    <Modal title={title} onClose={onClose}>
      <div className="mt-pick">
        {list.map((p) => <button key={p.id} onClick={() => onPick(p.id)}><Avatar p={p} size={36} /><span>{who(p)}</span>{note?.(p)}</button>)}
        {none && <button className="mt-none" onClick={() => onPick(null)}>{none}</button>}
      </div>
    </Modal>
  )
}

/* ---------- during: stopwatch, substitutions, goals, cards ---------- */
type Ask = { t: 'goal' | 'yellow' | 'red'; p?: string } | null

function Play({ m, put, byId, squad, onDone }: Ctx & { onDone: () => void }) {
  const { t } = useT()
  const [now, setNow] = useState(() => Date.now())
  const [ask, setAsk] = useState<Ask>(null)
  const [outAt, setOutAt] = useState<number | null>(null)
  const [inId, setInId] = useState<string | null>(null)
  const live = !!m.clock?.at
  useWakeLock(live)
  useEffect(() => {
    if (!live) return
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(id)
  }, [live])

  const { slots } = playThrough(m, m.done ? endMin(m) : totalMin(m))
  const on = new Set(slots)
  const sentOff = new Set(m.events.filter((e) => e.t === 'red').map((e) => e.p))
  const bench = squad.filter((p) => !on.has(p.id) && !sentOff.has(p.id) && !(m.out ?? []).includes(p.id))
  const [us, them] = scoreOf(m)
  const p = m.clock?.p ?? 0
  const sec = clockSec(m, Math.max(now, m.clock?.at ?? 0))
  const last = p >= m.periods - 1
  const n = (k: Key, v: number) => t(k).replace('{n}', String(v))

  const add = (e: Omit<MatchEvent, 'id' | 'm'>) => put((x) => ({ ...x, events: [...x.events, { id: uid(), m: endMin(x), ...e }] }))
  const sub = (i: number, pid: string) => { add({ t: 'sub', p: pid, ...(slots[i] ? { a: slots[i]! } : {}) }); setOutAt(null); setInId(null) }
  const start = () => put((x) => ({ ...x, clock: { p: x.clock?.p ?? 0, sec: x.clock?.sec ?? 0, at: Date.now() } }))
  const pause = () => put((x) => ({ ...x, clock: { p: x.clock!.p, sec: clockSec(x, Date.now()) } }))
  const nextPeriod = () => put((x) => ({ ...x, clock: { p: x.clock!.p + 1, sec: 0 } }))
  const finish = () => {
    put((x) => {
      const { clock, ...rest } = x
      const early = clock && clock.p < x.periods - 1 ? { end: minuteNow(x, Date.now()) } : {}
      return { ...rest, ...early, ...(clock ? { clock: { p: clock.p, sec: clockSec(x, Date.now()) } } : {}), done: true }
    })
    onDone()
  }
  const onPitch = slots.flatMap((id) => (id && byId.get(id) ? [byId.get(id)!] : []))

  return (
    <div className="mt-grid mt-live">
      <div className="mt-side">
        <section className="mt-board">
          <div className="mt-score"><span>{m.group}</span><b>{us}:{them}</b><span>{m.rival}</span></div>
          {!m.done && <>
            <div className={'clock' + (sec >= m.len * 60 ? ' over' : '')}>{String(Math.floor(sec / 60)).padStart(2, '0')}:{String(sec % 60).padStart(2, '0')}</div>
            <p>{p + 1}-{t('mtPeriod')} / {m.periods}</p>
            <button className="btn big cone-btn" onClick={live ? pause : start}>{live ? t('pause') : sec > 0 ? t('resume') : p > 0 ? n('mtStartPeriod', p + 1) : t('mtStart')}</button>
            <div className="row">
              {!last && m.clock && sec > 0 && <button className="btn ghost light" onClick={nextPeriod}>{n('mtEndPeriod', p + 1)}</button>}
              <ConfirmButton label={t('mtFinish')} confirmLabel={t('mtFinishYes')} onConfirm={finish} />
            </div>
          </>}
        </section>
        <div className="mt-acts">
          <button className="btn" onClick={() => setAsk({ t: 'goal' })}><Ic n="ball" />{t('mtGoal')}</button>
          <button className="btn ghost" onClick={() => add({ t: 'against' })}>{t('mtAgainst')}</button>
          <button className="btn ghost" onClick={() => setAsk({ t: 'yellow' })}><i className="mt-card y" />{t('mtYellow')}</button>
          <button className="btn ghost" onClick={() => setAsk({ t: 'red' })}><i className="mt-card r" />{t('mtRed')}</button>
        </div>
      </div>
      <div className="mt-side">
        {!onPitch.length && <p className="note">{t('mtNoLineup')}</p>}
        <p className="mt-hint" aria-live="polite">{t(outAt !== null ? 'mtSubIn' : inId ? 'mtSubOut' : 'mtSubHint')}</p>
        <MatchPitch id="mtp" shape={m.formation} slots={slots} players={byId} sel={outAt} onPlace={(i) => (inId ? sub(i, inId) : setOutAt(outAt === i ? null : i))} />
        <div className="mt-bench" role="group" aria-label={t('mtBench')}>
          <b>{t('mtBench')}</b>
          {bench.map((b) => <button key={b.id} aria-pressed={inId === b.id} onClick={() => (outAt !== null ? sub(outAt, b.id) : setInId(inId === b.id ? null : b.id))}><Avatar p={b} size={30} />{who(b)}</button>)}
          {!bench.length && <span className="muted">{t('mtNobody')}</span>}
        </div>
      </div>
      <Log m={m} put={put} byId={byId} />
      {ask && (
        <PlayerPick title={t(ask.p ? 'mtWhoAssist' : ask.t === 'goal' ? 'mtWhoScored' : 'mtWhoCard')}
          list={(!onPitch.length ? squad : ask.t === 'goal' ? onPitch : [...onPitch, ...bench]).filter((x) => x.id !== ask.p)}
          none={ask.p ? t('mtNoAssist') : ask.t === 'goal' ? t('mtUnknown') : undefined}
          onPick={(pid) => {
            if (ask.t === 'goal' && !ask.p && pid) return setAsk({ t: 'goal', p: pid }) // then ask for the assist
            add({ t: ask.t, ...(ask.p ? { p: ask.p, ...(pid ? { a: pid } : {}) } : pid ? { p: pid } : {}) })
            setAsk(null)
          }}
          onClose={() => { if (ask.p) add({ t: 'goal', p: ask.p }); setAsk(null) }} />
      )}
    </div>
  )
}

const EV: Record<MatchEvent['t'], Key> = { goal: 'mtGoal', against: 'mtAgainst', sub: 'mtSub', yellow: 'mtYellow', red: 'mtRed' }
const evText = (e: MatchEvent, byId: Map<string, Player>) => {
  const n = (id?: string) => (id ? byId.get(id)?.name ?? '—' : '')
  return e.t === 'sub' ? [n(e.p), n(e.a)].filter(Boolean).join(' ← ') : e.t === 'goal' && e.a ? `${n(e.p)} (${n(e.a)})` : n(e.p)
}

/** What happened, by minute; the minute can be corrected and a wrong entry removed. */
function Log({ m, put, byId }: Pick<Ctx, 'm' | 'put' | 'byId'>) {
  const { t } = useT()
  const list = [...m.events].sort((a, b) => a.m - b.m)
  return (
    <section className="panel mt-log">
      <h3>{t('mtLog')}</h3>
      {!list.length && <p className="muted">{t('mtNoLog')}</p>}
      <ul>
        {list.map((e) => (
          <li key={e.id}>
            <Num value={e.m} max={240} label={t('mtMinute')} onSet={(v) => put((x) => ({ ...x, events: x.events.map((y) => (y.id === e.id ? { ...y, m: v ?? 0 } : y)) }))} />
            <span><b>{t(EV[e.t])}</b> {evText(e, byId)}</span>
            <button className="x" aria-label={`${t('del')}: ${t(EV[e.t])} ${evText(e, byId)}`} onClick={() => put((x) => ({ ...x, events: x.events.filter((y) => y.id !== e.id) }))}>×</button>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** A whole number that may be left empty while typing; `auto` is shown when nothing is typed in. */
function Num({ value, auto, min = 0, max, label, onSet }: { value?: number; auto?: number; min?: number; max: number; label: string; onSet: (v: number | undefined) => void }) {
  const [text, setText] = useState<string | null>(null)
  return (
    <input className="mt-num" type="number" inputMode="numeric" min={min} max={max} aria-label={label} placeholder={auto === undefined ? '' : String(auto)} value={text ?? value ?? ''}
      onFocus={(e) => e.target.select()} onBlur={() => setText(null)}
      onChange={(e) => {
        setText(e.target.value)
        if (e.target.value === '') return onSet(undefined)
        const v = Math.round(Number(e.target.value))
        if (Number.isFinite(v)) onSet(Math.min(max, Math.max(min, v)))
      }} />
  )
}

/* ---------- after: score, minutes, marks, summary ---------- */
/** The players who took part, with their numbers from the events. */
function rowsOf({ m, byId }: Pick<Ctx, 'm' | 'byId'>) {
  const auto = playThrough({ ...m, mins: undefined }).mins
  const n = (t: MatchEvent['t'], k: 'p' | 'a', id: string) => m.events.filter((e) => e.t === t && e[k] === id).length
  const ids = new Set([...Object.keys(auto), ...Object.keys(m.mins ?? {})])
  return [...ids].flatMap((id) => {
    const p = byId.get(id)
    return p ? [{ p, auto: auto[id] ?? 0, min: m.mins?.[id] ?? auto[id] ?? 0, goals: n('goal', 'p', id), assists: n('goal', 'a', id), yellow: n('yellow', 'p', id), red: n('red', 'p', id) }] : []
  }).sort((a, b) => a.p.num - b.p.num)
}
export const Cards = ({ y, r }: { y: number; r: number }) => (y || r ? <span className="mt-cards">{y > 0 && <><i className="mt-card y" />{y}</>}{r > 0 && <><i className="mt-card r" />{r}</>}</span> : <>—</>)

function Report({ m, put, byId, squad, pdf, onReopen }: Ctx & { pdf: React.ReactNode; onReopen: () => void }) {
  const { t } = useT()
  const [us, them] = scoreOf(m)
  const count = (k: MatchEvent['t']) => m.events.filter((e) => e.t === k).length
  const setIn = (key: 'mins' | 'marks', pid: string, v?: number) => put((x) => { const o = { ...(x[key] ?? {}) }; if (v === undefined) delete o[pid]; else o[pid] = v; return { ...x, [key]: o } })
  if (!m.done) return (
    <div className="panel">
      <p className="muted" style={{ margin: 0 }}>{t('mtNotDone')}</p>
      <div className="row" style={{ justifyContent: 'flex-start' }}><button className="btn" onClick={onReopen}>{t('mtPlay')} ›</button></div>
    </div>
  )
  return (
    <>
      <div className="panel">
        <div className="mt-final">
          <label>{m.group}<Num value={us} min={count('goal')} max={99} label={`${t('mtScore')}: ${m.group}`} onSet={(v) => put((x) => ({ ...x, us: v }))} /></label>
          <b>:</b>
          <label>{m.rival}<Num value={them} min={count('against')} max={99} label={`${t('mtScore')}: ${m.rival}`} onSet={(v) => put((x) => ({ ...x, them: v }))} /></label>
          <label className="mt-lasted">{t('mtLasted')}<Num value={m.end} auto={totalMin(m)} min={1} max={240} label={t('mtLasted')} onSet={(v) => put((x) => ({ ...x, end: v }))} /></label>
        </div>
        <div className="tw">
          <table className="dev-table mt-table">
            <thead><tr><th className="sticky">{t('pname')}</th><th>{t('mtMins')}</th><th>{t('mtGoals')}</th><th>{t('mtAssists')}</th><th>{t('mtCards')}</th><th>{t('mtMark')}</th></tr></thead>
            <tbody>
              {rowsOf({ m, byId }).map((r) => (
                <tr key={r.p.id}>
                  <td className="sticky">{who(r.p)}</td>
                  <td><Num value={m.mins?.[r.p.id]} auto={r.auto} max={240} label={`${t('mtMins')}: ${r.p.name}`} onSet={(v) => setIn('mins', r.p.id, v)} /></td>
                  <td className="num">{r.goals || '—'}</td><td className="num">{r.assists || '—'}</td><td><Cards y={r.yellow} r={r.red} /></td>
                  <td>
                    <select className="sel small" aria-label={`${t('mtMark')}: ${r.p.name}`} value={m.marks?.[r.p.id] ?? ''} onChange={(e) => setIn('marks', r.p.id, Number(e.target.value) || undefined)}>
                      <option value="">—</option>{[1, 2, 3, 4, 5].map((v) => <option key={v}>{v}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted small-note">{t('mtMarkHint')}</p>
        <label className="mt-sum">{t('mtSummary')}<textarea rows={4} maxLength={5000} value={m.notes ?? ''} placeholder={t('mtSummaryPh')} onChange={(e) => put((x) => ({ ...x, notes: e.target.value }))} /></label>
        <div className="row mt-tools">{pdf}<ParentButton label={t('prResult')} players={squad} news={() => ({ type: 'result', ref: m.id, date: m.date, rival: m.rival, us, them, items: rowsOf({ m, byId }).map((r) => ({ player: r.p.id, mins: r.min, goals: r.goals, assists: r.assists })) })} /><button className="btn ghost small" onClick={() => { put(({ done: _d, end: _e, ...x }) => x); onReopen() }}>{t('mtReopen')}</button></div>
      </div>
      <Log m={m} put={put} byId={byId} />
    </>
  )
}

/* ---------- picture and PDF (no marks: they are for the coach only) ---------- */
function MatchFile({ m, byId, squad, kind, onDone }: Ctx & { kind: 'pdf' | 'img'; onDone: () => void }) {
  const { t, months } = useT()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const name = pdfName(`${m.group}-${m.rival}-${m.date}`)
    void (kind === 'pdf' ? sheetToPdf(ref.current!, name) : sheetToImage(ref.current!, name.replace(/pdf$/, 'png')))
      .catch(() => { /* the coach can press again */ }).finally(onDone)
  }, [])
  const d = parse(m.date)
  const [us, them] = scoreOf(m)
  const [a, b, sa, sb] = m.home ? [m.group, m.rival, us, them] : [m.rival, m.group, them, us]
  const starts = new Set(m.lineup)
  const bench = squad.filter((p) => !starts.has(p.id) && !(m.out ?? []).includes(p.id))
  return createPortal(
    <div className={'print-sheet pdf-render rep' + (kind === 'img' ? ' mt-img' : '')} ref={ref}>
      <header className="ps-head">
        <div className="ps-small">Pro Football · {t(KIND[m.kind])}</div>
        <h1>{a} {m.done ? `${sa}:${sb}` : '–'} {b}</h1>
        <p>{d.getDate()} {months[d.getMonth()]} {d.getFullYear()}{m.time && `, ${m.time}`}{m.place && ` · ${m.place}`} · {m.formation}</p>
      </header>
      <section className="mt-sheet">
        <MatchPitch id="mtf" shape={m.formation} slots={m.lineup} players={byId} />
        <div>
          <h2>{t('mtLineup')}</h2>
          <ul className="rep-goals">{m.lineup.map((id, i) => id && byId.get(id) && <li key={i}>{who(byId.get(id))}</li>)}</ul>
          {bench.length > 0 && <><h2>{t('mtBench')}</h2><ul className="rep-goals">{bench.map((p) => <li key={p.id}>{who(p)}</li>)}</ul></>}
        </div>
      </section>
      {kind === 'pdf' && m.events.length > 0 && (
        <section>
          <h2>{t('mtLog')}</h2>
          <ul className="rep-goals">{[...m.events].sort((x, y) => x.m - y.m).map((e) => <li key={e.id}>{e.m}′ {t(EV[e.t])} {evText(e, byId)}</li>)}</ul>
        </section>
      )}
      {kind === 'pdf' && m.done && (
        <section>
          <h2>{t('mtReport')}</h2>
          <table className="rep-tests">
            <thead><tr><th>{t('pname')}</th><th>{t('mtMins')}</th><th>{t('mtGoals')}</th><th>{t('mtAssists')}</th><th>{t('mtYellow')}</th><th>{t('mtRed')}</th></tr></thead>
            <tbody>{rowsOf({ m, byId }).map((r) => <tr key={r.p.id}><td>{who(r.p)}</td><td>{r.min}</td><td>{r.goals || '—'}</td><td>{r.assists || '—'}</td><td>{r.yellow || '—'}</td><td>{r.red || '—'}</td></tr>)}</tbody>
          </table>
        </section>
      )}
      {kind === 'pdf' && m.notes?.trim() && <section><h2>{t('mtSummary')}</h2><p style={{ whiteSpace: 'pre-wrap' }}>{m.notes}</p></section>}
    </div>, document.body)
}

/** Opens a match from any screen (Today, Calendar). */
export const openMatch = (m: Match) => setPrefs({ tab: 'team', teamView: 'games', teamGroup: m.group, match: m.id })
export const isLive = (m: Match) => !!m.clock && !m.done
