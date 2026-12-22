import { useState } from 'react'
import { Ic } from '../components/Icon'
import { useT, useDrills, sessionMinutes } from '../hooks'
import { useData, setPrefs } from '../store'
import { addDays, iso, monday } from '../dates'
import { SessionForm } from './SessionForm'
import { Season } from './Season'
import { openMatch } from '../components/MatchView'
import { byDate, scoreOf } from '../match'

export function Calendar() {
  const { t, days, months } = useT()
  const data = useData()
  const drills = useDrills()
  const [offset, setOffset] = useState(0)
  const [newOn, setNewOn] = useState<string | null>(null)
  const [mode, setMode] = useState<'week' | 'season'>('week')
  const start = addDays(monday(new Date()), offset * 7)
  const today = iso(new Date())
  return (
    <>
      <div className="head">
        <div><h1>{mode === 'season' ? t('season') : t('cal')}</h1><p className="sub">{mode === 'season' ? t('seasonSub') : t('calSub')}</p></div>
        {mode === 'week' && <div className="row">
          <button className="btn ghost small" onClick={() => setOffset(offset - 1)}>‹ {t('prevWeek')}</button>
          <button className="btn ghost small" onClick={() => setOffset(0)}>{t('today')}</button>
          <button className="btn ghost small" onClick={() => setOffset(offset + 1)}>{t('nextWeek')} ›</button>
        </div>}
      </div>
      <div className="libtabs" role="group">
        {(['week', 'season'] as const).map((v) => <button key={v} aria-pressed={mode === v} onClick={() => setMode(v)}>{v === 'week' ? <><Ic n="week" />{t('vWeek')}</> : <><Ic n="season" />{t('season')}</>}</button>)}
      </div>
      {mode === 'season' ? <Season /> : <div className="week">
        {days.map((name, i) => {
          const d = addDays(start, i), k = iso(d)
          const ev = data.sessions.filter((s) => s.date === k).sort((a, b) => (a.time ?? '').localeCompare(b.time ?? ''))
          const games = (data.matches ?? []).filter((m) => m.date === k).sort(byDate)
          return (
            <div key={k} className={'day' + (k === today ? ' today' : '')}>
              <h4><span>{name}</span><span className="muted">{d.getDate()} {months[d.getMonth()]}</span></h4>
              {ev.map((s) => (
                <button key={s.id} className="ev" onClick={() => setPrefs({ selected: s.id, tab: 'plan' })}>
                  <b>{s.time && `${s.time} · `}{s.group}</b>{s.goal} · {sessionMinutes(s, drills)} {t('min')}
                </button>
              ))}
              {games.map((m) => (
                <button key={m.id} className="ev mt-ev" onClick={() => openMatch(m)}>
                  <b>{m.time && `${m.time} · `}{m.group}</b>{t('mtMatch')}: {m.rival}{m.done && ` · ${scoreOf(m).join(':')}`}
                </button>
              ))}
              <button className="add-day" onClick={() => setNewOn(k)} aria-label={t('newS')}>+ {t('addSession')}</button>
            </div>
          )
        })}
      </div>}
      {newOn && <SessionForm defaultDate={newOn} onClose={() => setNewOn(null)} />}
    </>
  )
}
