import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Ic } from './Icon'
import { Avatar } from './Avatar'
import { useT } from '../hooks'
import { useBackClose } from '../back'
import { useData, usePrefs, setPrefs } from '../store'
import { iso, parse } from '../dates'
import { attStats, attStatus } from '../attendance'
import { MARK_AREAS, MARK_LABEL, TESTS, areaAvg, bandOf, cooperGrade, evalsOf, fmt, lastMarked, playerAge, testSeries, trend, type MarkArea, type TestDef } from '../devtests'
import { NORM_SOURCES, ACADEMY_JUMP_P50, ZONE_LABEL, ageOn, hasNorms, normFor, pctText, percentileOf, valueAt, zoneOf, type Sex } from '../norms'
import { inRange, betterPct, firstLast, marksFirstLast, overall, perSeason, seasonLabel, seasonMonths, seasonOf, seasonRange, seasonsOf, type SeasonStart } from '../progress'
import { AreaBars, Awards, EvalForm, Goals, Profile, ReportPdf, Stat } from './PlayerCard'
import { hasPremium, useAccess } from '../premium/access'
import { ParentLinks } from './ParentSend'
import { PaywallModal } from '../premium/Locked'
import { dict } from '../i18n'
import { byDate, playThrough, playerStats, scoreOf } from '../match'
import { Cards } from './MatchView'
import type { Eval, Match, Player, Text } from '../types'

type Tab = 'sum' | 'year' | 'tests' | 'marks' | 'att' | 'games' | 'info'

/** Words used only on this page. */
const W = {
  back: { uz: 'Jamoa', ru: 'Команда' },
  tabs: {
    sum: { uz: 'Umumiy', ru: 'Обзор' },
    year: { uz: "Yillik o'sish", ru: 'Рост за год' },
    tests: { uz: 'Testlar', ru: 'Тесты' },
    marks: { uz: 'Baholar', ru: 'Оценки' },
    att: { uz: 'Davomat', ru: 'Посещаемость' },
    games: { uz: "O'yinlar", ru: 'Матчи' },
    info: { uz: "Ma'lumot", ru: 'Данные' },
  } as Record<Tab, Text>,
  season: { uz: 'Mavsum', ru: 'Сезон' },
  seasonStart: { uz: 'Mavsum boshlanishi', ru: 'Начало сезона' },
  jan: { uz: 'Yanvar (kalendar yil)', ru: 'Январь (календарный год)' },
  sep: { uz: "Sentyabr (o'quv yili)", ru: 'Сентябрь (учебный год)' },
  attSeason: { uz: 'Mavsumdagi davomat', ru: 'Посещаемость за сезон' },
  overall: { uz: "O'rtacha baho", ru: 'Средняя оценка' },
  height: { uz: "Bo'yi", ru: 'Рост' },
  testsDone: { uz: 'Test natijalari', ru: 'Результатов тестов' },
  lastTest: { uz: 'oxirgisi', ru: 'последний' },
  sinceStart: { uz: 'mavsum boshidan', ru: 'с начала сезона' },
  topGrowth: { uz: "Mavsumdagi eng katta o'sish", ru: 'Наибольший прогресс за сезон' },
  noGrowth: { uz: "Bu mavsumda bir testni kamida ikki marta o'tkazing: shunda o'sish shu yerda ko'rinadi.", ru: 'Проведите хотя бы один тест дважды за сезон, и прогресс появится здесь.' },
  startEnd: { uz: 'Mavsum boshi va oxiri', ru: 'Начало и конец сезона' },
  startEndHint: { uz: "Har bir test uchun mavsumdagi birinchi va oxirgi natija solishtiriladi.", ru: 'Для каждого теста сравниваются первый и последний результат сезона.' },
  start: { uz: 'Boshida', ru: 'В начале' },
  end: { uz: 'Oxirida', ru: 'В конце' },
  change: { uz: "O'zgarish", ru: 'Изменение' },
  level: { uz: 'Daraja (yosh me\'yori)', ru: 'Уровень (возрастная норма)' },
  once: { uz: 'bir marta', ru: 'один раз' },
  noSeasonTests: { uz: "Bu mavsumda test o'tkazilmagan.", ru: 'В этом сезоне тестов не было.' },
  marksSeason: { uz: 'Baholar: mavsum boshi va oxiri', ru: 'Оценки: начало и конец сезона' },
  noSeasonMarks: { uz: 'Bu mavsumda baholanmagan.', ru: 'В этом сезоне оценок не было.' },
  oneMark: { uz: "Mavsumda bitta baholash bor. O'zgarishni ko'rish uchun mavsum oxirida yana baholang.", ru: 'В сезоне одна оценка. Оцените ещё раз в конце сезона, чтобы увидеть изменение.' },
  byYears: { uz: "Yillar bo'yicha", ru: 'По годам' },
  byYearsHint: { uz: 'Har bir mavsumning oxirgi natijasi. Strelka oldingi mavsumga nisbatan.', ru: 'Последний результат каждого сезона. Стрелка — по сравнению с прошлым сезоном.' },
  allResults: { uz: 'Barcha natijalar', ru: 'Все результаты' },
  how: { uz: "Qanday o'tkaziladi", ru: 'Как проводить' },
  normBand: { uz: "Yashil yo'lak — shu yoshdagi bolalarning o'rta yarmi (P25–P75), punktir — o'rtacha (P50).", ru: 'Зелёная полоса — средняя половина детей этого возраста (P25–P75), пунктир — середина (P50).' },
  normNeedBirth: { uz: "Yosh me'yori bilan solishtirish uchun profilga tug'ilgan sanani kiriting.", ru: 'Чтобы сравнить с возрастной нормой, укажите в профиле дату рождения.' },
  normBoys: { uz: "Jinsi ko'rsatilmagan, o'g'il bolalar me'yori olindi.", ru: 'Пол не указан, взята норма для мальчиков.' },
  normWho: { uz: 'Kim bilan solishtiriladi', ru: 'С кем сравниваем' },
  academyP50: { uz: "Futbol akademiyasidagi tengdoshlarning o'rtachasi", ru: 'Середина у сверстников из футбольной академии' },
  pctHelp: { uz: "P60 — 100 nafar tengdoshdan taxminan 60 nafaridan yaxshi natija.", ru: 'P60 — результат лучше, чем примерно у 60 из 100 сверстников.' },
  maturity: { uz: "12–15 yoshda bolalar har xil tezlikda o'sadi: erta o'sgan bola tezroq va kuchliroq bo'ladi. Me'yor faqat yo'l-yo'riq, asosiysi — bolaning o'z natijalari o'smoqdami.", ru: 'В 12–15 лет дети растут с разной скоростью: рано созревший ребёнок быстрее и сильнее. Норма — только ориентир, главное — растут ли собственные результаты ребёнка.' },
  noNorm: { uz: "Bu test uchun ishonchli yosh me'yori topilmadi, faqat bolaning o'z o'sishi kuzatiladi.", ru: 'Надёжной возрастной нормы для этого теста нет, отслеживается только собственный прогресс.' },
  marksChart: { uz: "Baholar vaqt bo'yicha", ru: 'Оценки во времени' },
  marksTable: { uz: "Har bir ko'nikma bo'yicha tarix", ru: 'История по каждому навыку' },
  monthly: { uz: "Oylar bo'yicha", ru: 'По месяцам' },
  seasonsAtt: { uz: "Mavsumlar bo'yicha", ru: 'По сезонам' },
  sessions: { uz: "Mashg'ulot", ru: 'Тренировок' },
  came: { uz: 'Keldi', ru: 'Пришёл' },
  sources: { uz: 'Manbalar', ru: 'Источники' },
  photoTap: { uz: 'Rasmni almashtirish', ru: 'Сменить фото' },
  table: { uz: 'Jadval', ru: 'Таблица' },
}

/** Series colours (validated for colour-blind separation, light and dark). */
const AREA_COLOR: Record<MarkArea, string> = { tech: 'var(--s1)', tact: 'var(--s2)', phys: 'var(--s3)', psy: 'var(--s4)' }

/** A player's full profile page: photo, every indicator, charts over time and the change over each season. */
export function PlayerProfile({ player: p, onBack, onEdit }: { player: Player; onBack: () => void; onEdit: () => void }) {
  const { t, L, lang } = useT()
  const data = useData()
  const prefs = usePrefs()
  const access = useAccess()
  useBackClose(onBack)
  const [tab, setTab] = useState<Tab>('sum')
  const [form, setForm] = useState<Eval | 'new' | null>(null)
  const [pdf, setPdf] = useState(false)
  const [pay, setPay] = useState(false)
  const start: SeasonStart = prefs.seasonStart ?? 1
  const today = iso(new Date())
  const list = evalsOf(data.evals, p.id)
  const games = (data.matches ?? []).filter((m) => m.done && p.id in playThrough(m).mins).sort(byDate).reverse()
  const seasons = seasonsOf(p, list, data.sessions, start, today, games.map((m) => m.date))
  const [season, setSeason] = useState(seasonOf(today, start))
  const cur = seasons.includes(season) ? season : seasons[0]
  const range = seasonRange(cur, start)
  const age = playerAge(p)
  const top = useRef<HTMLDivElement>(null)
  useEffect(() => { window.scrollTo({ top: 0 }) }, [])

  const report = () => (hasPremium(access) ? setPdf(true) : setPay(true))
  const ctx: Ctx = { p, list, start, season: cur, range, sex: p.sex ?? 'm' }

  // KPI
  const att = attStats(data.sessions, p.id, range[0], range[1])
  const mfl = marksFirstLast(list, range)
  // the selected season's latest overall, and its change since the season's first assessment
  const ov = mfl ? overall(mfl.last) : null
  const ovStart = mfl && mfl.n > 1 ? overall(mfl.first) : null, ovEnd = mfl && mfl.n > 1 ? overall(mfl.last) : null
  const h = testSeries(list, 'h')
  let growth: number | null = null
  if (h.length > 1) { const days = (parse(h[h.length - 1].date).getTime() - parse(h[0].date).getTime()) / 864e5; if (days >= 60) growth = ((h[h.length - 1].v - h[0].v) / days) * 365 }
  const nTests = list.reduce((n, e) => n + Object.keys(e.tests ?? {}).length, 0)
  const lastTestDate = [...list].reverse().find((e) => e.tests && Object.keys(e.tests).length)?.date

  const seasonPicker = (
    <div className="pp-season">
      <label className="inline">{L(W.season)}:
        <select className="sel" value={cur} onChange={(e) => setSeason(Number(e.target.value))}>
          {seasons.map((y) => <option key={y} value={y}>{seasonLabel(y, start)}</option>)}
        </select>
      </label>
      <label className="inline muted">{L(W.seasonStart)}:
        <select className="sel small" value={start} onChange={(e) => { const s = Number(e.target.value) as SeasonStart; setPrefs({ seasonStart: s }); setSeason(seasonOf(today, s)) }}>
          <option value={1}>{L(W.jan)}</option>
          <option value={9}>{L(W.sep)}</option>
        </select>
      </label>
    </div>
  )

  return (
    <div className="pp" ref={top}>
      <div className="pp-bar">
        <button className="btn ghost small" onClick={onBack}>‹ {L(W.back)}</button>
        <div className="pp-actions">
          <button className="btn ghost small" onClick={report} disabled={pdf}>{pdf ? '⏳ ' + t('pdfMaking') : <><Ic n="file" />{t('parentReport')}{!hasPremium(access) && <Ic n="lock" />}</>}</button>
          <button className="btn small" onClick={() => setForm('new')}>+ {t('newEval')}</button>
        </div>
      </div>

      <section className="pp-hero panel">
        <button className="pp-photo" onClick={onEdit} title={L(W.photoTap)} aria-label={L(W.photoTap)}>
          <Avatar p={p} size={132} />
          <span className="pp-photo-ed"><Ic n="edit" /></span>
        </button>
        <div className="pp-id">
          <h1>{p.name}</h1>
          <p className="pp-chips">
            <span className="chip">№{p.num}</span>
            <span className="chip">{t(('pos_' + p.pos) as 'pos_GK')}{p.pos2 && <> / {t(('pos_' + p.pos2) as 'pos_GK')}</>}</span>
            <span className="chip">{p.group}</span>
            {age != null && <span className="chip">{age} {t('years')}</span>}
            {p.foot && <span className="chip">{t(p.foot === 'R' ? 'footR' : p.foot === 'L' ? 'footL' : 'footB')}</span>}
          </p>
          <p className="muted pp-stage">{t('ageStage')}: {L(bandOf(age).name)}</p>
          <button className="btn ghost small" onClick={onEdit}><Ic n="edit" />{t('editProfile')}</button>
        </div>
        <div className="pp-kpis">
          <Stat big={att.total ? `${att.pct}%` : '—'} label={`${L(W.attSeason)} ${seasonLabel(cur, start)}`} sub={att.total ? `${att.came} / ${att.total}` : ''} />
          <Stat big={ov == null ? '—' : ov.toFixed(1)} label={`${L(W.overall)} (1–5)`} sub={ovEnd != null && ovStart != null ? `${ovEnd - ovStart >= 0 ? '+' : ''}${(ovEnd - ovStart).toFixed(1)} ${L(W.sinceStart)}` : ''} />
          <Stat big={h.length ? `${fmt(h[h.length - 1].v, 0.5)}` : '—'} label={`${L(W.height)}, ${t('cm')}`} sub={growth != null ? `${growth > 0 ? '+' : ''}${growth.toFixed(1)} ${t('cmYear')}` : ''} />
          <Stat big={String(nTests)} label={L(W.testsDone)} sub={lastTestDate ? `${L(W.lastTest)}: ${dShort(lastTestDate, lang)}` : ''} />
        </div>
        {p.medical && <p className="pc-med pp-med" role="note"><b>{t('medical')}:</b> {p.medical}</p>}
      </section>

      <div className="libtabs pp-tabs" role="tablist">
        {(Object.keys(W.tabs) as Tab[]).map((k) => <button key={k} role="tab" aria-selected={tab === k} aria-pressed={tab === k} onClick={() => setTab(k)}>{L(W.tabs[k])}</button>)}
      </div>

      {tab === 'sum' && <Summary ctx={ctx} />}
      {tab === 'year' && <div className="panel pp-panel">{seasonPicker}<SeasonCompare ctx={ctx} /><SeasonMarks ctx={ctx} /><YearsTable ctx={ctx} seasons={seasons} /></div>}
      {tab === 'tests' && <TestsTab ctx={ctx} />}
      {tab === 'marks' && <MarksTab ctx={ctx} />}
      {tab === 'att' && <div className="panel pp-panel">{seasonPicker}<AttTab ctx={ctx} seasons={seasons} /></div>}
      {tab === 'games' && (
        <div className="panel pp-panel">
          {hasPremium(access) ? <>{seasonPicker}<GamesTab p={p} list={games.filter((m) => inRange(m.date, range))} /></> : <>
            <p className="muted" style={{ margin: 0 }}><Ic n="lock" /> {t('mtSeasonLock')}</p>
            <button className="btn" style={{ alignSelf: 'flex-start' }} onClick={() => setPay(true)}>{t('premiumMore')}</button>
          </>}
        </div>
      )}
      {tab === 'info' && <div className="panel pp-panel pc"><Profile p={p} list={list} /><ParentLinks player={p} /><Goals p={p} /><Awards p={p} /><History list={list} onOpen={setForm} /></div>}

      <p className="muted small-note pp-src">{L(W.sources)}: {lang === 'ru' ? 'тест Купера — FIFA, часть 8.1' : "Kuper testi — FIFA, 8.1-qism"} · {Object.values(NORM_SOURCES).map((s) => <a key={s.id} href={s.url} target="_blank" rel="noreferrer">{L(s.short)}</a>).reduce<React.ReactNode[]>((a, x, i) => (i ? [...a, ' · ', x] : [x]), [])}</p>

      {form && <EvalForm player={p} ev={form === 'new' ? undefined : form} onClose={() => setForm(null)} />}
      {pay && <PaywallModal why="generic" title={t(tab === 'games' ? 'mtSeason' : 'parentReport')} onClose={() => setPay(false)} />}
      {pdf && <ReportPdf player={p} onDone={() => setPdf(false)} />}
    </div>
  )
}

interface Ctx { p: Player; list: Eval[]; start: SeasonStart; season: number; range: [string, string]; sex: Sex }

const dShort = (s: string, lang: 'uz' | 'ru') => { const d = parse(s); return `${d.getDate()} ${dict[lang].months[d.getMonth()]} ${d.getFullYear()}` }
const dNum = (s: string) => `${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(2, 4)}`

/** The norm verdict for one result: zone, percentile text, source. */
function verdict(x: TestDef, v: number, date: string, ctx: Ctx) {
  const a = ageOn(ctx.p, date)
  const n = normFor(x.id, ctx.sex, a)
  if (!n) return null
  const pct = percentileOf(n.row, v, x.better === 'low')
  return { zone: zoneOf(pct), pct, n, age: a! }
}

function ZoneTag({ x, v, date, ctx }: { x: TestDef; v: number; date: string; ctx: Ctx }) {
  const { L, lang } = useT()
  if (x.id === 'cooper') { const a = ageOn(ctx.p, date) ?? playerAge(ctx.p); return a != null && a >= 15 ? <span className="zt z2">FIFA: {L(cooperGrade(v))}</span> : null }
  const r = verdict(x, v, date, ctx)
  if (!r) return null
  return <span className={'zt z' + r.zone} title={`${L(r.n.src.short)} · ${r.age} ${lang === 'ru' ? 'лет' : 'yosh'}`}>{L(ZONE_LABEL[r.zone])} · {pctText(r.n.row, r.pct, lang)}</span>
}

/* ---------- matches of the season ---------- */
function GamesTab({ p, list }: { p: Player; list: Match[] }) {
  const { t, lang } = useT()
  const s = playerStats(list, p.id)
  if (!list.length) return <p className="muted">{t('mtNoDone')}</p>
  return (
    <>
      <div className="pc-stats">
        <Stat big={String(s.games)} label={t('mtGames')} /><Stat big={String(s.min)} label={t('mtMins')} /><Stat big={String(s.goals)} label={t('mtGoals')} /><Stat big={String(s.assists)} label={t('mtAssists')} />
        <Stat big={s.mark?.toFixed(1) ?? '—'} label={`${t('mtMark')} (1–5)`} />
      </div>
      <div className="tw">
        <table className="pp-table">
          <thead><tr><th>{t('mtMatch')}</th><th className="num">{t('mtScore')}</th><th className="num">{t('mtMins')}</th><th className="num">{t('mtGoals')}</th><th className="num">{t('mtAssists')}</th><th className="num">{t('mtCards')}</th><th className="num">{t('mtMark')}</th></tr></thead>
          <tbody>
            {list.map((m) => {
              const r = playerStats([m], p.id)
              return <tr key={m.id}><td>{m.rival}<small className="muted"> {dShort(m.date, lang)}</small></td><td className="num">{scoreOf(m).join(':')}</td><td className="num">{r.min}</td><td className="num">{r.goals || '—'}</td><td className="num">{r.assists || '—'}</td><td className="num"><Cards y={r.yellow} r={r.red} /></td><td className="num">{r.mark ?? '—'}</td></tr>
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}

/* ---------- overview ---------- */
function Summary({ ctx }: { ctx: Ctx }) {
  const { t, L, lang } = useT()
  const { list, range } = ctx
  const marked = lastMarked(list)
  const prevMarked = marked ? lastMarked(list.filter((e) => e.date < marked.date)) : undefined
  const tests = TESTS.filter((x) => testSeries(list, x.id).length > 0)
  const note = [...list].reverse().find((e) => e.note?.trim())
  const growth = TESTS.filter((x) => x.better).map((x) => { const f = firstLast(list, x.id, range); const pc = f && f.n > 1 ? betterPct(f.first.v, f.last.v, x.better) : null; return { x, f, pc } })
    .filter((g) => g.pc != null && g.pc > 0).sort((a, b) => b.pc! - a.pc!).slice(0, 3)
  return (
    <div className="pp-grid">
      <section className="panel pp-panel">
        <h3>{t('marks')}{marked && <small className="muted"> · {dShort(marked.date, lang)}</small>}</h3>
        {!marked ? <p className="muted">{t('noMarksYet')}</p> : <AreaBars cur={marked} prev={prevMarked} />}
      </section>
      <section className="panel pp-panel">
        <h3>{L(W.topGrowth)} <small className="muted">· {seasonLabel(ctx.season, ctx.start)}</small></h3>
        {growth.length === 0 ? <p className="muted">{L(W.noGrowth)}</p> : (
          <ul className="pp-top">
            {growth.map(({ x, f, pc }) => (
              <li key={x.id}><b>{L(x.name)}</b><span className="num">{fmt(f!.first.v, x.step)} → {fmt(f!.last.v, x.step)} {L(x.unit)}</span><span className="up">▲ {pc!.toFixed(0)}%</span></li>
            ))}
          </ul>
        )}
      </section>
      <section className="panel pp-panel pp-wide">
        <h3>{t('tests')}</h3>
        {tests.length === 0 ? <p className="muted">{t('noTestsYet')}</p> : <>
          <div className="pc-tests">{tests.map((x) => <Tile key={x.id} x={x} ctx={ctx} />)}</div>
          <p className="muted small-note">{t('chartUp')}</p>
        </>}
      </section>
      {note && (
        <section className="panel pp-panel pp-wide">
          <h3>{t('coachNote')}<small className="muted"> · {dShort(note.date, lang)}</small></h3>
          <p className="pc-note">{note.note}</p>
        </section>
      )}
    </div>
  )
}

function Tile({ x, ctx }: { x: TestDef; ctx: Ctx }) {
  const { L, t, lang } = useT()
  const s = testSeries(ctx.list, x.id)
  const last = s[s.length - 1]
  const tr = trend(x, s.length > 1 ? s[s.length - 2].v : undefined, last.v)
  const diff = last.v - s[0].v
  return (
    <div className="tt">
      <p className="tt-name">{L(x.name)}</p>
      <p className="tt-val"><b>{fmt(last.v, x.step)}</b> {L(x.unit)}{tr !== 0 && <span className={tr > 0 ? 'up' : 'down'}>{tr > 0 ? ' ▲' : ' ▼'}</span>}</p>
      {s.length > 1 && <p className="tt-sub muted">{t('sinceFirst')}: {diff > 0 ? '+' : ''}{fmt(diff, x.step)} {L(x.unit)}</p>}
      <ZoneTag x={x} v={last.v} date={last.date} ctx={ctx} />
      {s.length > 1 && <MiniSpark pts={s} better={x.better} label={(i) => `${dShort(s[i].date, lang)}: ${fmt(s[i].v, x.step)} ${L(x.unit)}`} />}
    </div>
  )
}

function MiniSpark({ pts, better, label }: { pts: { v: number }[]; better: TestDef['better']; label: (i: number) => string }) {
  const W2 = 160, H = 40, P = 5
  const vs = pts.map((p) => p.v), lo = Math.min(...vs), span = Math.max(...vs) - lo || 1
  const xy = pts.map((p, i) => { let k = (p.v - lo) / span; if (better === 'low') k = 1 - k; return [P + (i / (pts.length - 1)) * (W2 - 2 * P), H - P - k * (H - 2 * P)] })
  return (
    <svg className="spark" viewBox={`0 0 ${W2} ${H}`} preserveAspectRatio="none" role="img" aria-label={pts.map((_, i) => label(i)).join('; ')}>
      <polyline points={xy.map((q) => q.join(',')).join(' ')} className="sp-line" />
      {xy.map(([a, b], i) => <circle key={i} cx={a} cy={b} r={3} className="sp-dot"><title>{label(i)}</title></circle>)}
    </svg>
  )
}

/* ---------- season: start vs end ---------- */
function SeasonCompare({ ctx }: { ctx: Ctx }) {
  const { L, lang } = useT()
  const rows = TESTS.map((x) => ({ x, f: firstLast(ctx.list, x.id, ctx.range) })).filter((r) => r.f)
  return (
    <section className="pp-sec">
      <h3>{L(W.startEnd)} · {seasonLabel(ctx.season, ctx.start)}</h3>
      <p className="muted small-note">{L(W.startEndHint)}</p>
      {rows.length === 0 ? <p className="muted">{L(W.noSeasonTests)}</p> : (
        <div className="tw">
          <table className="pp-table pp-cmp">
            <thead><tr><th>{lang === 'ru' ? 'Тест' : 'Test'}</th><th>{L(W.start)}</th><th>{L(W.end)}</th><th>{L(W.change)}</th><th>{L(W.level)}</th></tr></thead>
            <tbody>
              {rows.map(({ x, f }) => {
                const one = f!.n === 1
                const d = f!.last.v - f!.first.v
                const tr = one ? 0 : trend(x, f!.first.v, f!.last.v)
                const pc = one ? null : betterPct(f!.first.v, f!.last.v, x.better)
                return (
                  <tr key={x.id}>
                    <th>{L(x.name)}<small className="muted"> ({L(x.unit)})</small></th>
                    <td className="num" data-l={L(W.start)}>{fmt(f!.first.v, x.step)}<small className="muted"> {dNum(f!.first.date)}</small></td>
                    <td className="num" data-l={L(W.end)}>{one ? <span className="muted">{L(W.once)}</span> : <>{fmt(f!.last.v, x.step)}<small className="muted"> {dNum(f!.last.date)}</small></>}</td>
                    <td className="num" data-l={L(W.change)}>{one ? '—' : <>{d > 0 ? '+' : ''}{fmt(d, x.step)}{pc != null && <span className={tr > 0 ? 'up' : tr < 0 ? 'down' : 'muted'}> {tr > 0 ? '▲' : tr < 0 ? '▼' : ''} {Math.abs(pc).toFixed(0)}%</span>}</>}</td>
                    <td className="pp-lv">
                      {!one && <ZoneTag x={x} v={f!.first.v} date={f!.first.date} ctx={ctx} />}
                      {!one && verdict(x, f!.first.v, f!.first.date, ctx) && <span className="muted"> → </span>}
                      <ZoneTag x={x} v={f!.last.v} date={f!.last.date} ctx={ctx} />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

function SeasonMarks({ ctx }: { ctx: Ctx }) {
  const { L, t } = useT()
  const m = marksFirstLast(ctx.list, ctx.range)
  return (
    <section className="pp-sec">
      <h3>{L(W.marksSeason)}</h3>
      {!m ? <p className="muted">{L(W.noSeasonMarks)}</p> : m.n === 1 ? <><AreaBars cur={m.last} /><p className="muted small-note">{L(W.oneMark)}</p></> : <>
        <AreaBars cur={m.last} prev={m.first} />
        <details className="pc-more">
          <summary>{t('markDetails')}</summary>
          <div className="tw">
            <table className="pp-table">
              <thead><tr><th></th><th>{L(W.start)} <small className="muted">{dNum(m.first.date)}</small></th><th>{L(W.end)} <small className="muted">{dNum(m.last.date)}</small></th><th>{L(W.change)}</th></tr></thead>
              <tbody>
                {MARK_AREAS.map((a) => [
                  <tr key={a.id} className="pp-grp"><th colSpan={4}>{L(a.name)}</th></tr>,
                  ...a.items.map((i) => {
                    const k = a.id + '.' + i.id, f = m.first.marks?.[k], l = m.last.marks?.[k]
                    if (f == null && l == null) return null
                    const d = f != null && l != null ? l - f : null
                    return <tr key={k}><td>{L(i.name)}</td><td className="num">{f ?? '—'}</td><td className="num">{l ?? '—'}</td><td className="num">{d == null ? '—' : <span className={d > 0 ? 'up' : d < 0 ? 'down' : 'muted'}>{d > 0 ? '▲ +' + d : d < 0 ? '▼ ' + d : '='}</span>}</td></tr>
                  }),
                ])}
              </tbody>
            </table>
          </div>
        </details>
      </>}
    </section>
  )
}

function YearsTable({ ctx, seasons }: { ctx: Ctx; seasons: number[] }) {
  const { L, lang } = useT()
  const ys = [...seasons].sort((a, b) => a - b)
  const rows = TESTS.map((x) => ({ x, m: perSeason(ctx.list, x.id, ctx.start) })).filter((r) => r.m.size)
  const marks = new Map<number, number>()
  for (const y of ys) { const f = marksFirstLast(ctx.list, seasonRange(y, ctx.start)); const v = f ? overall(f.last) : null; if (v != null) marks.set(y, v) }
  if (!rows.length && !marks.size) return null
  return (
    <section className="pp-sec">
      <h3>{L(W.byYears)}</h3>
      <p className="muted small-note">{L(W.byYearsHint)}</p>
      <div className="tw">
        <table className="pp-table pp-years">
          <thead><tr><th></th>{ys.map((y) => <th key={y} className="num">{seasonLabel(y, ctx.start)}</th>)}</tr></thead>
          <tbody>
            {marks.size > 0 && (
              <tr><th>{L(W.overall)}</th>{ys.map((y, i) => { const v = marks.get(y), pv = i ? marks.get(ys[i - 1]) : undefined; return <td key={y} className="num">{v == null ? '—' : <>{v.toFixed(1)}{pv != null && v !== pv && <span className={v > pv ? 'up' : 'down'}> {v > pv ? '▲' : '▼'}</span>}</>}</td> })}</tr>
            )}
            {rows.map(({ x, m }) => (
              <tr key={x.id}>
                <th>{L(x.name)}<small className="muted"> ({L(x.unit)})</small></th>
                {ys.map((y, i) => {
                  const c = m.get(y), pv = i ? m.get(ys[i - 1]) : undefined
                  const tr = c && pv ? trend(x, pv.v, c.v) : 0
                  return <td key={y} className="num" title={c ? dShort(c.date, lang) : ''}>{c ? <>{fmt(c.v, x.step)}{tr !== 0 && <span className={tr > 0 ? 'up' : 'down'}> {tr > 0 ? '▲' : '▼'}</span>}</> : '—'}</td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

/* ---------- tests: one chart per test with the age norm ---------- */
function TestsTab({ ctx }: { ctx: Ctx }) {
  const { t, L } = useT()
  const tests = TESTS.filter((x) => testSeries(ctx.list, x.id).length > 0)
  const needBirth = !ctx.p.birth && !ctx.p.born && tests.some((x) => hasNorms(x.id))
  return (
    <div className="pp-grid">
      {tests.length === 0 && <div className="panel pp-panel pp-wide"><p className="muted">{t('noTestsYet')}</p></div>}
      {needBirth && <p className="note pp-wide">{L(W.normNeedBirth)}</p>}
      {tests.map((x) => <TestChartCard key={x.id} x={x} ctx={ctx} />)}
      {tests.length > 0 && <div className="pp-wide muted small-note"><p>{L(W.pctHelp)}</p><p>{L(W.maturity)}</p></div>}
    </div>
  )
}

function TestChartCard({ x, ctx }: { x: TestDef; ctx: Ctx }) {
  const { L, lang } = useT()
  const s = testSeries(ctx.list, x.id)
  const band = s.map((q) => { const n = normFor(x.id, ctx.sex, ageOn(ctx.p, q.date)); return n ? { d: q.date, lo: valueAt(n.row, 25), mid: valueAt(n.row, 50), hi: valueAt(n.row, 75) } : null }).filter((b): b is NonNullable<typeof b> => !!b)
  const last = s[s.length - 1]
  const v = verdict(x, last.v, last.date, ctx)
  const src = v?.n.src
  const acad = x.id === 'jump' && v ? ACADEMY_JUMP_P50[v.age] : undefined
  return (
    <section className="panel pp-panel">
      <h3>{L(x.name)} <small className="muted">({L(x.unit)})</small></h3>
      <p className="tt-val"><b>{fmt(last.v, x.step)}</b> {L(x.unit)} <small className="muted">{dShort(last.date, lang)}</small></p>
      <ZoneTag x={x} v={last.v} date={last.date} ctx={ctx} />
      <TrendChart
        series={[{ id: x.id, label: L(x.name), color: 'var(--s1)', pts: s }]}
        band={band}
        invert={x.better === 'low'}
        fmtV={(n) => `${fmt(n, x.step)} ${L(x.unit)}`}
        lang={lang}
      />
      {band.length > 0 && <p className="muted small-note">{L(W.normBand)}</p>}
      {src && <p className="muted small-note"><b>{L(W.normWho)}:</b> {L(src.who)}. <a href={src.url} target="_blank" rel="noreferrer">{L(src.short)}</a>{!ctx.p.sex && <> {L(W.normBoys)}</>}</p>}
      {acad && <p className="muted small-note">{L(W.academyP50)} ({v!.age}): {acad} {L(x.unit)} · <a href={NORM_SOURCES.nowak25.url} target="_blank" rel="noreferrer">{L(NORM_SOURCES.nowak25.short)}</a></p>}
      {!hasNorms(x.id) && x.better && x.id !== 'cooper' && <p className="muted small-note">{L(W.noNorm)}</p>}
      <details className="pc-more">
        <summary>{L(W.allResults)} ({s.length})</summary>
        <table className="pp-table pp-res"><tbody>
          {[...s].reverse().map((q, i, arr) => { const prev = arr[i + 1]; const tr = prev ? trend(x, prev.v, q.v) : 0; return <tr key={q.date}><td>{dShort(q.date, lang)}</td><td className="num">{fmt(q.v, x.step)} {L(x.unit)}{tr !== 0 && <span className={tr > 0 ? 'up' : 'down'}> {tr > 0 ? '▲' : '▼'}</span>}</td><td><ZoneTag x={x} v={q.v} date={q.date} ctx={ctx} /></td></tr> })}
        </tbody></table>
        <p className="muted small-note"><b>{L(W.how)}:</b> {L(x.how)}</p>
      </details>
    </section>
  )
}

/* ---------- marks over time ---------- */
function MarksTab({ ctx }: { ctx: Ctx }) {
  const { t, L, lang } = useT()
  const ev = ctx.list.filter((e) => e.marks && Object.keys(e.marks).length)
  if (!ev.length) return <div className="panel pp-panel"><p className="muted">{t('noMarksYet')}</p></div>
  const series = MARK_AREAS.map((a) => ({ id: a.id, label: L(a.name), color: AREA_COLOR[a.id], pts: ev.map((e) => ({ date: e.date, v: areaAvg(e, a.id) })).filter((q): q is { date: string; v: number } => q.v != null) })).filter((s) => s.pts.length)
  const cols = ev.slice(-8)
  return (
    <div className="pp-grid">
      <section className="panel pp-panel pp-wide">
        <h3>{L(W.marksChart)}</h3>
        <TrendChart series={series} domain={[1, 5]} fmtV={(n) => n.toFixed(1)} lang={lang} tall />
      </section>
      <section className="panel pp-panel pp-wide">
        <h3>{L(W.marksTable)}</h3>
        <div className="tw">
          <table className="pp-table">
            <thead><tr><th></th>{cols.map((e) => <th key={e.id} className="num">{dNum(e.date)}</th>)}</tr></thead>
            <tbody>
              {MARK_AREAS.map((a) => [
                <tr key={a.id} className="pp-grp"><th colSpan={cols.length + 1}><i className="pp-key" style={{ background: AREA_COLOR[a.id] }} />{L(a.name)}</th></tr>,
                ...a.items.filter((i) => cols.some((e) => e.marks?.[a.id + '.' + i.id] != null)).map((i) => (
                  <tr key={i.id}><td>{L(i.name)}</td>{cols.map((e, j) => { const v = e.marks?.[a.id + '.' + i.id]; const pv = j ? cols[j - 1].marks?.[a.id + '.' + i.id] : undefined; return <td key={e.id} className="num" title={v ? L(MARK_LABEL[v - 1]) : ''}>{v ?? '—'}{v != null && pv != null && v !== pv && <span className={v > pv ? 'up' : 'down'}>{v > pv ? '▲' : '▼'}</span>}</td> })}</tr>
                )),
              ])}
            </tbody>
          </table>
        </div>
        <p className="muted small-note">1 — {L(MARK_LABEL[0])}, 3 — {L(MARK_LABEL[2])}, 5 — {L(MARK_LABEL[4])}</p>
      </section>
    </div>
  )
}

/* ---------- attendance by month and by season ---------- */
function AttTab({ ctx, seasons }: { ctx: Ctx; seasons: number[] }) {
  const { t, L, months } = useT()
  const data = useData()
  const pid = ctx.p.id
  const all = attStats(data.sessions, pid, ctx.range[0], ctx.range[1])
  const ms = seasonMonths(ctx.season, ctx.start).map((m) => {
    const r = attStats(data.sessions, pid, m + '-01', m + '-31')
    return { m, r }
  })
  const reasons = { ill: 0, inj: 0, exc: 0 }
  for (const s of data.sessions) { if (s.date < ctx.range[0] || s.date > ctx.range[1]) continue; const st = attStatus(s, pid); if (st === 'ill' || st === 'inj' || st === 'exc') reasons[st]++ }
  return (
    <>
      <section className="pp-sec">
        {all.total === 0 ? <p className="muted">{t('noAttYet')}</p> : (
          <div className="pc-stats">
            <Stat big={`${all.pct}%`} label={t('attAll')} sub={`${all.came} / ${all.total}`} />
            <Stat big={String(all.late)} label={t('late')} />
            <Stat big={String(all.missed)} label={t('why_no')} />
            <Stat big={String(reasons.ill)} label={t('why_ill')} />
            <Stat big={String(reasons.inj)} label={t('why_inj')} />
            <Stat big={String(reasons.exc)} label={t('excused')} />
          </div>
        )}
      </section>
      <section className="pp-sec">
        <h3>{L(W.monthly)}</h3>
        <div className="pp-months" role="img" aria-label={ms.map(({ m, r }) => `${months[Number(m.slice(5)) - 1]}: ${r.total ? r.pct + '%' : '—'}`).join('; ')}>
          {ms.map(({ m, r }) => (
            <div key={m} className="pp-mo" title={r.total ? `${r.came} / ${r.total}` : ''}>
              <span className="pp-mo-v">{r.total ? r.pct + '%' : ''}</span>
              <span className="pp-mo-bar"><i style={{ height: r.total ? `${Math.max(r.pct, 2)}%` : 0 }} className={r.pct >= 80 ? 'hi' : r.pct >= 60 ? 'mid' : 'lo'} /></span>
              <span className="pp-mo-l">{months[Number(m.slice(5)) - 1]}</span>
            </div>
          ))}
        </div>
      </section>
      {seasons.length > 1 && (
        <section className="pp-sec">
          <h3>{L(W.seasonsAtt)}</h3>
          <table className="pp-table">
            <thead><tr><th>{L(W.season)}</th><th className="num">{L(W.sessions)}</th><th className="num">{L(W.came)}</th><th className="num">%</th></tr></thead>
            <tbody>{seasons.map((y) => { const [f, to] = seasonRange(y, ctx.start); const r = attStats(data.sessions, pid, f, to); return <tr key={y}><td>{seasonLabel(y, ctx.start)}</td><td className="num">{r.total}</td><td className="num">{r.came}</td><td className="num">{r.total ? r.pct + '%' : '—'}</td></tr> })}</tbody>
          </table>
        </section>
      )}
    </>
  )
}

function History({ list, onOpen }: { list: Eval[]; onOpen: (e: Eval) => void }) {
  const { t, L, lang } = useT()
  if (!list.length) return null
  return (
    <section className="pc-sec">
      <h3>{t('evalHistory')}</h3>
      <ul className="pc-hist">
        {[...list].reverse().map((e) => (
          <li key={e.id}>
            <button className="link" onClick={() => onOpen(e)}>{dShort(e.date, lang)}</button>
            <span className="muted">{e.marks && Object.keys(e.marks).length > 0 && <>{t('marks')} · </>}{Object.keys(e.tests ?? {}).map((k) => { const x = TESTS.find((y) => y.id === k); return x ? L(x.name) : k }).join(', ')}{e.note ? ' · ✎' : ''}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------- line chart on a real time axis, with an optional norm band ---------- */
interface Series { id: string; label: string; color: string; pts: { date: string; v: number }[] }
function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [w, setW] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    setW(el.clientWidth)
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

function TrendChart({ series, band = [], invert, domain, fmtV, lang, tall }: {
  series: Series[]; band?: { d: string; lo: number; mid: number; hi: number }[]; invert?: boolean; domain?: [number, number]
  fmtV: (n: number) => string; lang: 'uz' | 'ru'; tall?: boolean
}) {
  const [ref, w] = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<string | null>(null)
  const H = tall ? 240 : 190, PL = 44, PR = 14, PT = 12, PB = 26
  const dates = [...new Set([...series.flatMap((s) => s.pts.map((p) => p.date)), ...band.map((b) => b.d)])].sort()
  const ts = dates.map((d) => parse(d).getTime())
  let t0 = Math.min(...ts), t1 = Math.max(...ts)
  if (t1 - t0 < 30 * 864e5) { t0 -= 20 * 864e5; t1 += 20 * 864e5 }
  const vals = [...series.flatMap((s) => s.pts.map((p) => p.v)), ...band.flatMap((b) => [b.lo, b.hi])]
  let [lo, hi] = domain ?? [Math.min(...vals), Math.max(...vals)]
  if (!domain) { const pad = (hi - lo) * 0.12 || Math.abs(hi) * 0.05 || 1; lo -= pad; hi += pad }
  const iw = Math.max(10, w - PL - PR), ih = H - PT - PB
  const X = (d: string) => PL + ((parse(d).getTime() - t0) / (t1 - t0 || 1)) * iw
  const Y = (v: number) => { let k = (v - lo) / (hi - lo || 1); if (invert) k = 1 - k; return PT + (1 - k) * ih }
  const ticks = domain ? [1, 2, 3, 4, 5] : [lo + (hi - lo) * 0.15, lo + (hi - lo) * 0.5, lo + (hi - lo) * 0.85]
  // x labels: at most ~5, spread by pixels
  const xl: string[] = []
  for (const d of dates) if (!xl.length || X(d) - X(xl[xl.length - 1]) > 64) xl.push(d)
  const xFmt = (d: string) => { const x = parse(d); return `${dict[lang].months[x.getMonth()].replace('мая', 'май')} ${String(x.getFullYear()).slice(2)}` }
  const bandPath = band.length > 1
    ? `M${band.map((b) => `${X(b.d)},${Y(b.hi)}`).join('L')}L${[...band].reverse().map((b) => `${X(b.d)},${Y(b.lo)}`).join('L')}Z`
    : band.length === 1 ? `M${X(band[0].d) - 14},${Y(band[0].hi)}H${X(band[0].d) + 14}V${Y(band[0].lo)}H${X(band[0].d) - 14}Z` : ''
  const midPath = band.length > 1 ? `M${band.map((b) => `${X(b.d)},${Y(b.mid)}`).join('L')}` : band.length === 1 ? `M${X(band[0].d) - 14},${Y(band[0].mid)}H${X(band[0].d) + 14}` : ''
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect(), mx = e.clientX - r.left
    let best = dates[0], bd = Infinity
    for (const d of dates) { const dd = Math.abs(X(d) - mx); if (dd < bd) { bd = dd; best = d } }
    setHover(best)
  }
  const hx = hover ? X(hover) : 0
  const tip = hover ? series.map((s) => ({ s, p: s.pts.find((p) => p.date === hover) })).filter((q) => q.p) : []
  const hb = hover ? band.find((b) => b.d === hover) : undefined
  return (
    <div className="tc" ref={ref}>
      {series.length > 1 && <p className="tc-legend">{series.map((s) => <span key={s.id}><i style={{ background: s.color }} />{s.label}</span>)}</p>}
      {w > 0 && (
        <svg width={w} height={H} onPointerMove={move} onPointerLeave={() => setHover(null)} role="img" aria-label={series.map((s) => `${s.label}: ${s.pts.map((p) => `${p.date} ${fmtV(p.v)}`).join(', ')}`).join('; ')}>
          {ticks.map((v, i) => <g key={i}><line x1={PL} x2={w - PR} y1={Y(v)} y2={Y(v)} className="tc-grid" /><text x={PL - 6} y={Y(v) + 4} className="tc-y">{domain ? v : fmtV(v).split(' ')[0]}</text></g>)}
          {xl.map((d) => { const x = X(d); const anchor = x > w - PR - 24 ? 'end' : x < PL + 24 ? 'start' : 'middle'; return <text key={d} x={anchor === 'end' ? w - 2 : anchor === 'start' ? Math.max(2, x - 12) : x} y={H - 8} className="tc-x" textAnchor={anchor}>{xFmt(d)}</text> })}
          {bandPath && <path d={bandPath} className="tc-band" />}
          {midPath && <path d={midPath} className="tc-mid" />}
          {series.map((s) => (
            <g key={s.id}>
              {s.pts.length > 1 && <polyline points={s.pts.map((p) => `${X(p.date)},${Y(p.v)}`).join(' ')} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" />}
              {s.pts.map((p) => <circle key={p.date} cx={X(p.date)} cy={Y(p.v)} r={hover === p.date ? 5.5 : 4} fill={s.color} className="tc-dot" />)}
            </g>
          ))}
          {hover && <line x1={hx} x2={hx} y1={PT} y2={PT + ih} className="tc-cross" />}
        </svg>
      )}
      {hover && tip.length > 0 && (
        <div className="tc-tip" style={{ left: Math.min(Math.max(hx - 70, 0), Math.max(0, w - 150)) }}>
          <b>{dShort(hover, lang)}</b>
          {tip.map(({ s, p }) => <span key={s.id}>{series.length > 1 && <i style={{ background: s.color }} />}{series.length > 1 ? s.label + ': ' : ''}{fmtV(p!.v)}</span>)}
          {hb && <span className="muted">P50: {fmtV(hb.mid)}</span>}
        </div>
      )}
    </div>
  )
}
