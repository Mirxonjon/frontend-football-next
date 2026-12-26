import { useState } from 'react'
import { useT } from '../hooks'
import { update, useData, usePrefs, setPrefs } from '../store'
import { Modal } from '../components/Modal'
import { EmptyState, Ic } from '../components/Icon'
import { PlayerProfile, dShort } from '../components/PlayerProfile'
import { PlayerForm } from '../components/PlayerForm'
import { PlayerList } from '../components/PlayerList'
import { MatchView } from '../components/MatchView'
import { Matches } from './Matches'
import { Fees } from './Fees'
import { ParentButton } from '../components/ParentSend'
import { Avatar } from '../components/Avatar'
import { TestDay } from '../components/TestDay'
import { GroupTests } from '../components/GroupTests'
import { GroupMarks } from '../components/GroupMarks'
import { DEV_W, StateTag, useNames } from '../components/DevSummary'
import { devSummary } from '../progress'
import { iso, parse, uid, addDays } from '../dates'
import { allGroups } from '../groups'
import { openTeamPaywall, teamLocked, useTeamLocked } from '../premium/access'
import { PaywallModal, PremiumNote } from '../premium/Locked'
import { attStats, attStatus, clearStatus, setStatus, type AttStatus } from '../attendance'
import { allTests, areaAvg, evalsOf, isDue, lastHeld, lastMarked, MARK_AREAS } from '../devtests'
import { dict } from '../i18n'
import type { Player, Session, Text } from '../types'

type View = 'att' | 'log' | 'dev' | 'games' | 'fees'
const WHY: AttStatus[] = ['no', 'ill', 'inj', 'exc']

/** Team: the coach's groups, players, attendance per session, the attendance log and the players' development. */
export function Team() {
  const { t } = useT()
  const data = useData()
  const prefs = usePrefs()
  const own = [...new Set([...data.groups, ...data.players.map((p) => p.group)])]
  const group = prefs.teamGroup && own.includes(prefs.teamGroup) ? prefs.teamGroup : own[0] ?? 'U12'
  const view: View = prefs.teamView ?? 'att'
  const [adding, setAdding] = useState(false)
  const [listing, setListing] = useState(false)
  const [editing, setEditing] = useState<Player | null>(null)
  const [card, setCard] = useState<string | null>(null)
  const [newGroup, setNewGroup] = useState(false)
  const [day, setDay] = useState<string | null>(null)   // the session opened from the log
  const players = data.players.filter((p) => p.group === group).sort((a, b) => a.num - b.num || a.name.localeCompare(b.name))
  const cardPlayer = card ? data.players.find((p) => p.id === card) : undefined

  const form = (adding || editing) && <PlayerForm key={'form-' + (editing?.id ?? 'new')} player={editing ?? undefined} group={group} onClose={() => { setAdding(false); setEditing(null) }} />
  if (cardPlayer) return <><PlayerProfile key={cardPlayer.id} player={cardPlayer} onBack={() => setCard(null)} onEdit={() => setEditing(cardPlayer)} />{form}</>
  const match = view === 'games' && prefs.match ? data.matches?.find((m) => m.id === prefs.match) : undefined
  if (match) return <MatchView key={match.id} match={match} onBack={() => setPrefs({ match: null })} />

  return (
    <>
      <div className="head">
        <div><h1>{t('team')}</h1><p className="sub">{t('teamSub2')}</p></div>
        <div className="head-btns">
          <button className="btn ghost" onClick={() => setListing(true)}>{t('plTitle')}</button>
          <button className="btn" onClick={() => setAdding(true)}>+ {t('addPlayer')}</button>
        </div>
      </div>
      <PremiumNote team />
      <div className="grp-bar" role="group" aria-label={t('group')}>
        {own.map((g) => (
          <button key={g} aria-pressed={g === group} onClick={() => setPrefs({ teamGroup: g })}>
            {g}<small>{data.players.filter((p) => p.group === g).length}</small>
          </button>
        ))}
        <button className="grp-add" onClick={() => setNewGroup(true)}>+ {t('newGroup')}</button>
      </div>
      <div className="libtabs" role="group">
        {(['att', 'log', 'games', 'fees', 'dev'] as const).map((v) => (
          <button key={v} aria-pressed={view === v} onClick={() => { setDay(null); setPrefs({ teamView: v }) }}>{t(v === 'att' ? 'attendance' : v === 'log' ? 'attLog' : v === 'games' ? 'mtTab' : v === 'fees' ? 'feTab' : 'devTab')}</button>
        ))}
      </div>
      {players.length === 0 ? (
        <div className="panel">
          <EmptyState icon="user" title={t('esPlayersT')} text={t('esPlayers')}>
            <button className="btn" onClick={() => setListing(true)}>{t('plTitle')}</button>
            <button className="btn ghost" onClick={() => setAdding(true)}>+ {t('addPlayer')}</button>
          </EmptyState>
        </div>
      ) : view === 'att' ? <Attendance group={group} players={players} open={setCard} day={day} />
        : view === 'games' ? <Matches key={group} group={group} players={players} open={setCard} />
        : view === 'fees' ? <Fees key={group} group={group} players={players} />
        : view === 'log' ? <AttLog group={group} players={players} open={setCard} openDay={(id) => { setDay(id); setPrefs({ teamView: 'att' }) }} />
        : <Development group={group} players={players} open={setCard} />}
      {newGroup && <GroupForm groups={own} onClose={() => setNewGroup(false)} />}
      {form}
      {listing && <PlayerList group={group} onClose={(g) => { setListing(false); if (g) setPrefs({ teamGroup: g }) }} />}
    </>
  )
}

/** Add a session for today, to mark attendance without a plan; returns its id, or null when that needs Premium. */
function addToday(group: string, goal: string): string | null {
  if (teamLocked()) { openTeamPaywall(); return null }
  const n = new Date()
  const s: Session = { id: uid(), date: iso(n), time: `${String(n.getHours()).padStart(2, '0')}:00`, group, goal, phases: { warm: [], main: [], cool: [] }, att: {} }
  update((d) => ({ ...d, sessions: [...d.sessions, s] }))
  return s.id
}

/* ---------- attendance for one session ---------- */
function Attendance({ group, players, open, day }: { group: string; players: Player[]; open: (id: string) => void; day: string | null }) {
  const { t, months, days } = useT()
  const data = useData()
  const today = iso(new Date())
  const list = data.sessions.filter((s) => s.group === group).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))
  const [pick, setPick] = useState(day)
  // default: today's session, else the last one that already happened, else the next one
  const s = list.find((x) => x.id === pick) ?? list.find((x) => x.date === today) ?? list.find((x) => x.date <= today) ?? list[list.length - 1]
  const hasToday = list.some((x) => x.date === today)

  const put = (fn: (x: Session) => Session) => s && update((d) => ({ ...d, sessions: d.sessions.map((x) => (x.id === s.id ? fn(x) : x)) }))
  const mark = (pid: string, st: AttStatus) => put((x) => (attStatus(x, pid) === st ? clearStatus(x, pid) : setStatus(x, pid, st)))
  const allCame = () => put((x) => players.reduce((acc, p) => (attStatus(acc, p.id) ? acc : setStatus(acc, p.id, 'yes')), x))

  const count = (f: (st: AttStatus | null) => boolean) => (s ? players.filter((p) => f(attStatus(s, p.id))).length : 0)
  const label = (x: Session) => { const d = parse(x.date); return `${days[(d.getDay() + 6) % 7]}, ${d.getDate()} ${months[d.getMonth()]} · ${x.time}${x.goal ? ' · ' + x.goal : ''}` }

  return (
    <div className="panel">
      <div className="head att-head">
        {s ? (
          <label className="inline">{t('session')}:
            <select className="sel" id="att-session" value={s.id} onChange={(e) => setPick(e.target.value)}>
              {list.map((x) => <option key={x.id} value={x.id}>{x.date === today ? t('today') + ' · ' : ''}{label(x)}</option>)}
            </select>
          </label>
        ) : <p className="muted" style={{ margin: 0 }}>{t('noGroupSessions')}</p>}
        {!hasToday && <button className="btn ghost small" onClick={() => setPick(addToday(group, t('trainingWord')))}><Ic n="check" />{t('quickAtt')}</button>}
      </div>
      {s && (
        <div className="att-sum">
          <span className="chip ok">{t('came')}: {count((x) => x === 'yes' || x === 'late')}</span>
          <span className="chip warn">{t('late')}: {count((x) => x === 'late')}</span>
          <span className="chip bad">{t('absent')}: {count((x) => x === 'no')}</span>
          <span className="chip">{t('excused')}: {count((x) => x === 'ill' || x === 'inj' || x === 'exc')}</span>
          {count((x) => x === null) > 0 && <button className="btn small" onClick={allCame}><Ic n="check" />{t(count((x) => x === null) === players.length ? 'allCame0' : 'allCame')}</button>}
        </div>
      )}
        <ul className="att-list">
          {players.map((p) => {
            const st = s ? attStatus(s, p.id) : null
            const r = attStats(data.sessions, p.id)
            const away = st && WHY.includes(st)
            return (
              <li key={p.id} className={'att-row' + (st ? ' st-' + st : '')}>
                <button className="att-who" onClick={() => open(p.id)} title={t('devCard')}>
                  <Avatar p={p} size={36} />
                  <span className="att-name"><b>{p.name}</b><small>{t(('pos_' + p.pos) as 'pos_GK')}{r.total > 0 && <> · {t('rate')} {r.pct}%</>}</small></span>
                </button>
                {s && <div className="att-btns" role="group" aria-label={p.name}>
                  <button aria-pressed={st === 'yes'} className="a-yes" onClick={() => mark(p.id, 'yes')}><Ic n="check" /><span>{t('came')}</span></button>
                  <button aria-pressed={st === 'late'} className="a-late" onClick={() => mark(p.id, 'late')}><span>{t('late')}</span></button>
                  <button aria-pressed={!!away} className="a-no" onClick={() => mark(p.id, away ? st! : 'no')}><span>{t('absent')}</span></button>
                </div>}
                {away && (
                  <select className="sel small att-why" aria-label={t('reason')} value={st!} onChange={(e) => put((x) => setStatus(x, p.id, e.target.value as AttStatus))}>
                    {WHY.map((w) => <option key={w} value={w}>{t(('why_' + w) as 'why_no')}</option>)}
                  </select>
                )}
              </li>
            )
          })}
        </ul>
        {s && players.some((p) => attStatus(s, p.id)) && <div className="row" style={{ justifyContent: 'flex-start' }}>
          {/* the reason of an absence (ill, injured) never goes to Telegram */}
          <ParentButton label={t('prAtt')} players={players} news={() => ({ type: 'att', ref: s.id, date: s.date, ...(s.time ? { time: s.time } : {}), items: players.flatMap((p) => { const st = attStatus(s, p.id); return st ? [{ player: p.id, state: st === 'yes' || st === 'late' ? st : 'no' as const }] : [] }) })} />
        </div>}
    </div>
  )
}

/* ---------- attendance log (players × sessions of a month) ---------- */
const SYM: Record<AttStatus, string> = { yes: '✓', late: 'K', no: '✗', ill: 'B', inj: 'J', exc: 'S' }
const SYM_RU: Record<AttStatus, string> = { yes: '✓', late: 'О', no: '✗', ill: 'Б', inj: 'Т', exc: 'У' }

const LOG_HINT: Text = { uz: "Belgilash yoki tuzatish uchun jadval tepasidagi kun raqamini bosing.", ru: 'Чтобы отметить или исправить, нажмите на число дня вверху таблицы.' }

function AttLog({ group, players, open, openDay }: { group: string; players: Player[]; open: (id: string) => void; openDay: (id: string) => void }) {
  const { t, L, lang, months } = useT()
  const data = useData()
  const [m, setM] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1) })
  const from = iso(m), to = iso(addDays(new Date(m.getFullYear(), m.getMonth() + 1, 1), -1))
  const list = data.sessions.filter((s) => s.group === group && s.date >= from && s.date <= to).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const today = iso(new Date())
  const sym = lang === 'ru' ? SYM_RU : SYM
  const shift = (n: number) => setM(new Date(m.getFullYear(), m.getMonth() + n, 1))
  return (
    <div className="panel">
      <div className="head">
        <div className="month-nav">
          <button className="btn ghost small" onClick={() => shift(-1)} aria-label={t('prev')}>‹</button>
          <b>{dict[lang].monthsFull[m.getMonth()]} {m.getFullYear()}</b>
          <button className="btn ghost small" onClick={() => shift(1)} aria-label={t('next')}>›</button>
        </div>
        <span className="chip">{list.length} {t('sessionsN')}</span>
      </div>
      {list.length === 0 && <div className="note note-act"><span>{t('noMonthSessions')}</span>{today >= from && today <= to && <button className="btn small" onClick={() => { const id = addToday(group, t('trainingWord')); if (id) openDay(id) }}><Ic n="check" />{t('quickAtt')}</button>}</div>}
      <div className="tw">
        <table className="att-log">
          <thead><tr><th className="sticky">{t('pname')}</th>{list.map((s) => <th key={s.id}><button className="log-day" onClick={() => openDay(s.id)} title={s.goal} aria-label={`${t('attendance')}: ${parse(s.date).getDate()} ${months[parse(s.date).getMonth()]} · ${s.time}`}>{parse(s.date).getDate()}</button></th>)}<th>%</th></tr></thead>
          <tbody>
            {players.map((p) => {
              const r = attStats(list, p.id)
              return (
                <tr key={p.id}>
                  <td className="sticky"><button className="link who" onClick={() => open(p.id)}><Avatar p={p} size={24} />{p.num}. {p.name}</button></td>
                  {list.map((s) => { const st = attStatus(s, p.id); return <td key={s.id} className={'lc' + (st ? ' st-' + st : '')} title={st ? t(('st_' + st) as 'st_yes') : ''}>{st ? sym[st] : '·'}</td> })}
                  <td className="num">{r.total ? r.pct + '%' : '—'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {list.length > 0 && <p className="muted small-note">{L(LOG_HINT)}</p>}
      <p className="legend muted">{(['yes', 'late', 'no', 'ill', 'inj', 'exc'] as AttStatus[]).map((k) => <span key={k}><b>{sym[k]}</b> {t(('st_' + k) as 'st_yes')}</span>)}</p>
    </div>
  )
}

/* ---------- development overview of the group ---------- */
const DEV_STEPS: { title: Text; text: Text }[] = [
  { title: { uz: 'Baholang', ru: 'Оцените' }, text: { uz: "Har bir bolaga 1 dan 5 gacha baho qo'ying: texnika, taktika, jismoniy, psixologiya.", ru: 'Поставьте каждому ребёнку оценки от 1 до 5: техника, тактика, физические качества, психология.' } },
  { title: { uz: "Test o'tkazing", ru: 'Проведите тест' }, text: { uz: "Masalan, 30 m ga yugurish. Natijalarni butun guruh uchun birdan yozasiz.", ru: 'Например, бег на 30 м. Результаты записываются сразу для всей группы.' } },
  { title: { uz: "O'sishni ko'ring", ru: 'Смотрите рост' }, text: { uz: "2–3 oydan keyin takrorlang. Kim o'syapti va nima ustida ishlash kerakligi shu yerda chiqadi.", ru: 'Повторите через 2–3 месяца. Здесь будет видно, кто растёт и над чем работать.' } },
]
const SUMMARY: Text = { uz: 'Umumiy xulosa', ru: 'Общий вывод' }
const RESULTS: Text = { uz: 'Test natijalari', ru: 'Результаты тестов' }
const DUE: Text = { uz: 'Takrorlash vaqti keldi, 3 oydan oshdi:', ru: 'Пора повторить, прошло больше 3 месяцев:' }

function Development({ group, players, open }: { group: string; players: Player[]; open: (id: string) => void }) {
  const { t, L, lang } = useT()
  const names = useNames()
  const data = useData()
  const [form, setForm] = useState<'marks' | 'tests' | null>(null)
  const [view, setView] = useState<'sum' | 'tests'>('sum')
  const tests = allTests(data.ownTests)
  const rows = players.map((p) => { const list = evalsOf(data.evals, p.id); return { p, list, s: devSummary(list, tests), marked: lastMarked(list) } })
  const lists = rows.map((r) => r.list)
  const used = tests.filter((x) => lastHeld(lists, x.id))
  const due = used.filter((x) => !x.off && isDue(lastHeld(lists, x.id), iso(new Date())))
  const empty = !used.length && !rows.some((r) => r.marked)
  const marksBtn = <button className="btn" onClick={() => setForm('marks')}><Ic n="star" />{t('groupMarks')}</button>
  const testsBtn = <button className="btn ghost" onClick={() => setForm('tests')}><Ic n="target" />{t('testDay')}</button>
  const who = (p: Player) => <button className="link who" onClick={() => open(p.id)}><Avatar p={p} size={24} />{p.num}. {p.name}</button>
  return (
    <div className="panel">
      {empty ? (
        <ol className="dev-steps">
          {DEV_STEPS.map((x, i) => <li key={i}><b>{L(x.title)}</b><p className="muted">{L(x.text)}</p>{i === 0 ? marksBtn : i === 1 ? testsBtn : null}</li>)}
        </ol>
      ) : <>
        <div className="head">
          <p className="muted" style={{ margin: 0, maxWidth: 560 }}>{t('devHint')}</p>
          <div className="row">{marksBtn}{testsBtn}</div>
        </div>
        <div className="libtabs" role="group">
          <button aria-pressed={view === 'sum'} onClick={() => setView('sum')}>{L(SUMMARY)}</button>
          <button aria-pressed={view === 'tests'} onClick={() => setView('tests')}>{L(RESULTS)}</button>
        </div>
        {due.length > 0 && <p className="note"><Ic n="clock" /> <b>{L(DUE)}</b> {due.map((x) => `${L(x.name)} (${dShort(lastHeld(lists, x.id), lang)})`).join(', ')}.</p>}
        {view === 'tests' ? <GroupTests rows={rows} open={open} onTest={() => setForm('tests')} /> : <>
        <div className="tw">
          <table className="dev-table dev-main">
            <thead><tr>
              <th className="sticky">{t('pname')}</th><th>{L(DEV_W.state)}</th><th>{L(DEV_W.strong)}</th><th>{L(DEV_W.weak)}</th>
              {MARK_AREAS.map((a) => <th key={a.id} title={t('markAvg')}>{L(a.name)}</th>)}
            </tr></thead>
            <tbody>
              {rows.map(({ p, s, marked }) => (
                <tr key={p.id}>
                  <td className="sticky">{who(p)}</td>
                  <td><StateTag s={s} /></td><td className="dev-w" data-l={L(DEV_W.strong)}>{names(s.strong)}</td><td className="dev-w" data-l={L(DEV_W.weak)}>{names(s.weak)}</td>
                  {MARK_AREAS.map((a) => { const v = areaAvg(marked, a.id); return <td key={a.id} className="num">{v == null ? '—' : v.toFixed(1)}</td> })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>}
      </>}
      {form === 'marks' && <GroupMarks players={players} group={group} onClose={() => setForm(null)} />}
      {form === 'tests' && <TestDay players={players} group={group} onClose={() => setForm(null)} onSaved={() => setView('tests')} />}
    </div>
  )
}

/* ---------- forms ---------- */
function GroupForm({ groups, onClose }: { groups: string[]; onClose: () => void }) {
  const { t } = useT()
  const [name, setName] = useState('')
  const [std, setStd] = useState('')
  const options = allGroups(groups).filter((g) => !groups.includes(g))
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const g = (name.trim() || std).slice(0, 30)
    if (!g) return
    update((d) => ({ ...d, groups: d.groups.includes(g) ? d.groups : [...d.groups, g] }))
    setPrefs({ teamGroup: g })
    onClose()
  }
  const locked = useTeamLocked()
  if (locked) return <PaywallModal why="team" onClose={onClose} />
  return (
    <Modal title={t('newGroup')} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label className="full">{t('stdGroup')}<select value={std} onChange={(e) => setStd(e.target.value)}><option value="">—</option>{options.map((g) => <option key={g}>{g}</option>)}</select></label>
        <label className="full">{t('ownGroupName')}<input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('groupPh')} maxLength={30} /></label>
        <div className="row full">
          <button type="button" className="btn ghost" onClick={onClose}>{t('cancel')}</button>
          <button className="btn" disabled={!name.trim() && !std}>{t('save')}</button>
        </div>
      </form>
    </Modal>
  )
}
