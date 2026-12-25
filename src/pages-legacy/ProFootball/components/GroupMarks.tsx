import { useState } from 'react'
import { Modal } from './Modal'
import { StarPick } from './PlayerCard'
import { useT } from '../hooks'
import { update, useData } from '../store'
import { iso } from '../dates'
import { useTeamLocked } from '../premium/access'
import { PaywallModal } from '../premium/Locked'
import { MARK_AREAS, MARK_LABEL, areaAvg, evalId, hasItemMarks } from '../devtests'
import type { Eval, Player, Text } from '../types'

const DETAILED: Text = { uz: 'batafsil baholangan', ru: 'оценено подробно' }
const HINT: Text = { uz: "Har bir bolaga yoshiga qarab 4 ta baho qo'ying. Bilmaganingizni bo'sh qoldiring. Batafsil baholash uchun o'yinchi ismini bosib, «Baholash»ni tanlang.", ru: 'Поставьте каждому ребёнку 4 оценки с учётом возраста. Чего не знаете, оставьте пустым. Для подробной оценки нажмите на имя игрока и выберите «Оценить».' }

/** Mark the whole group on one screen: one 1–5 mark per area for every player. */
export function GroupMarks({ players, group, onClose }: { players: Player[]; group: string; onClose: () => void }) {
  const { t, L } = useT()
  const data = useData()
  const [date, setDate] = useState(iso(new Date()))
  // what the coach touched, per date + player + area; null = the mark was taken off
  const [vals, setVals] = useState<Record<string, number | null>>({})
  const key = (pid: string, area: string) => `${date}|${pid}|${area}`
  const evalOf = (pid: string) => (data.evals ?? []).find((e) => e.id === evalId(pid, date))
  const value = (pid: string, area: string) => { const v = vals[key(pid, area)]; return v === undefined ? evalOf(pid)?.marks?.[area] ?? 0 : v ?? 0 }

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    update((d) => {
      const evals = [...(d.evals ?? [])]
      for (const p of players) {
        const touched = MARK_AREAS.filter((a) => vals[key(p.id, a.id)] !== undefined)
        if (!touched.length) continue
        const id = evalId(p.id, date)
        const i = evals.findIndex((x) => x.id === id)
        const cur: Eval = i >= 0 ? evals[i] : { id, pid: p.id, date }
        const marks = { ...cur.marks }
        for (const a of touched) { const v = vals[key(p.id, a.id)]; if (v == null) delete marks[a.id]; else marks[a.id] = v }
        if (i >= 0) evals[i] = { ...cur, marks }
        else if (Object.keys(marks).length) evals.push({ ...cur, marks })
      }
      return { ...d, evals }
    })
    onClose()
  }
  const locked = useTeamLocked()
  if (locked) return <PaywallModal why="team" onClose={onClose} />
  return (
    <Modal title={`${t('groupMarks')} · ${group}`} onClose={onClose} sheet>
      <form className="form" onSubmit={save}>
        <label>{t('date')}<input type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></label>
        <p className="full test-how">{L(HINT)}<br />{MARK_LABEL.map((m, i) => `${i + 1} — ${L(m)}`).join(', ')}</p>
        <div className="full gm-list">
          {players.map((p) => (
            <fieldset key={p.id} className="ev-area">
              <legend>{p.num}. {p.name}</legend>
              <div className="gm-areas">
                {MARK_AREAS.map((a) => {
                  const ev = evalOf(p.id)
                  return (
                    <div key={a.id} className="ev-item">
                      <span>{L(a.name)}</span>
                      {hasItemMarks(ev, a.id)
                        ? <small className="muted">{areaAvg(ev, a.id)!.toFixed(1)} · {L(DETAILED)}</small>
                        : <StarPick label={`${p.name}: ${L(a.name)}`} value={value(p.id, a.id)} onPick={(n) => setVals({ ...vals, [key(p.id, a.id)]: n })} />}
                    </div>
                  )
                })}
              </div>
            </fieldset>
          ))}
        </div>
        <div className="row full">
          <button type="button" className="btn ghost" onClick={onClose}>{t('cancel')}</button>
          <button className="btn">{t('save')}</button>
        </div>
      </form>
    </Modal>
  )
}
