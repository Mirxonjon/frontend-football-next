import { useState } from 'react'
import { Avatar } from '../components/Avatar'
import { EmptyState, Ic } from '../components/Icon'
import { MatchForm } from '../components/MatchForm'
import { Cards, KIND, isLive } from '../components/MatchView'
import { Modal } from '../components/Modal'
import { Stat } from '../components/PlayerCard'
import { parse, iso } from '../dates'
import { useT } from '../hooks'
import { byDate, playedLittle, playerStats, scoreOf } from '../match'
import { hasPremium, useAccess } from '../premium/access'
import { PaywallModal } from '../premium/Locked'
import { inRange, seasonLabel, seasonOf, seasonRange } from '../progress'
import { setPrefs, useData, usePrefs } from '../store'
import type { Match, Player } from '../types'

/** The group's matches: what is coming, what was played, and the season's totals. */
export function Matches({ group, players, open }: { group: string; players: Player[]; open: (id: string) => void }) {
  const { t } = useT()
  const data = useData()
  const access = useAccess()
  const [adding, setAdding] = useState(false)
  const [season, setSeason] = useState(false)
  const list = (data.matches ?? []).filter((m) => m.group === group).sort(byDate)
  const next = list.filter((m) => !m.done), past = list.filter((m) => m.done).reverse()
  const rows = (title: string, l: Match[]) => l.length > 0 && <section className="mt-list"><h3>{title}</h3>{l.map((m) => <MatchRow key={m.id} m={m} />)}</section>
  return (
    <div className="panel">
      <div className="row" style={{ justifyContent: 'flex-start' }}>
        <button className="btn" onClick={() => setAdding(true)}>+ {t('mtNew')}</button>
        {past.length > 0 && <button className="btn ghost" onClick={() => setSeason(true)}><Ic n="season" />{t('mtSeason')}{!hasPremium(access) && <Ic n="lock" />}</button>}
      </div>
      {list.length === 0 && <EmptyState icon="ball" title={t('mtEsT')} text={t('mtEs')} />}
      {rows(t('mtNext'), next)}
      {rows(t('mtPast'), past)}
      {adding && <MatchForm group={group} onClose={() => setAdding(false)} />}
      {season && (hasPremium(access) ? <SeasonStats list={past} players={players} open={open} onClose={() => setSeason(false)} /> : <PaywallModal why="generic" title={t('mtSeason')} onClose={() => setSeason(false)} />)}
    </div>
  )
}

function MatchRow({ m }: { m: Match }) {
  const { t, months } = useT()
  const d = parse(m.date)
  const [us, them] = scoreOf(m)
  const res = us > them ? 'ok' : us < them ? 'bad' : 'warn'
  return (
    <button className="sess" onClick={() => setPrefs({ match: m.id })}>
      <span className="date"><b>{d.getDate()}</b><span>{months[d.getMonth()]}</span></span>
      <span className="mt-row-t"><span className="t">{m.rival}</span><span className="m">{m.time && `${m.time} · `}{t(KIND[m.kind])} · {t(m.home ? 'mtHome' : 'mtAway')}</span></span>
      {isLive(m) ? <span className="chip cone">{t('mtLive')} · {us}:{them}</span> : m.done && <span className={'chip ' + res}><b>{us}:{them}</b></span>}
    </button>
  )
}

function SeasonStats({ list, players, open, onClose }: { list: Match[]; players: Player[]; open: (id: string) => void; onClose: () => void }) {
  const { t } = useT()
  const start = usePrefs().seasonStart ?? 1
  const years = [...new Set([seasonOf(iso(new Date()), start), ...list.map((m) => seasonOf(m.date, start))])].sort((a, b) => b - a)
  const [year, setYear] = useState(years[0])
  const cur = list.filter((m) => inRange(m.date, seasonRange(year, start)))
  const little = playedLittle(cur, players.map((p) => p.id))
  const scores = cur.map(scoreOf)
  const sum = (k: 0 | 1) => scores.reduce((a, s) => a + s[k], 0)
  const rows = players.map((p) => ({ p, s: playerStats(cur, p.id) })).sort((a, b) => b.s.min - a.s.min)
  return (
    <Modal title={t('mtSeason')} onClose={onClose} sheet>
      <select className="sel mt-year" aria-label={t('mtSeason')} value={year} onChange={(e) => setYear(Number(e.target.value))}>{years.map((y) => <option key={y} value={y}>{seasonLabel(y, start)}</option>)}</select>
      {!cur.length ? <p className="muted">{t('mtNoDone')}</p> : <>
        <div className="pc-stats">
          <Stat big={String(cur.length)} label={t('mtGames')} />
          <Stat big={[scores.filter(([a, b]) => a > b), scores.filter(([a, b]) => a === b), scores.filter(([a, b]) => a < b)].map((x) => x.length).join(' / ')} label={t('mtWdl')} />
          <Stat big={`${sum(0)}:${sum(1)}`} label={t('mtGoalsFA')} />
        </div>
        <div className="tw">
          <table className="dev-table">
            <thead><tr><th className="sticky">{t('pname')}</th><th>{t('mtGames')}</th><th>{t('mtMins')}</th><th>{t('mtGoals')}</th><th>{t('mtAssists')}</th><th>{t('mtCards')}</th><th>{t('mtMark')}</th></tr></thead>
            <tbody>
              {rows.map(({ p, s }) => (
                <tr key={p.id}>
                  <td className="sticky"><button className="link who" onClick={() => { onClose(); open(p.id) }}><Avatar p={p} size={24} />{p.num}. {p.name}</button></td>
                  <td className="num">{s.games}</td>
                  <td className="num">{s.min}{little.has(p.id) && <span className="chip cone mt-little">{t('mtLittle')}</span>}</td>
                  <td className="num">{s.goals || '—'}</td><td className="num">{s.assists || '—'}</td><td><Cards y={s.yellow} r={s.red} /></td><td className="num">{s.mark?.toFixed(1) ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {little.size > 0 && <p className="muted small-note">{t('mtLittleHint')}</p>}
      </>}
    </Modal>
  )
}
