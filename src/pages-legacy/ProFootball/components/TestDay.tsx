import { useRef, useState } from 'react'
import { Modal } from './Modal'
import { Ic } from './Icon'
import { OwnTestForm } from './OwnTestForm'
import { dShort } from './PlayerProfile'
import { useT } from '../hooks'
import { update, useData } from '../store'
import { iso } from '../dates'
import { useTeamLocked } from '../premium/access'
import { PaywallModal } from '../premium/Locked'
import { allTests, bandOf, diffText, evalId, evalsOf, fmt, groupAge, isDue, lastHeld, playerAge, testSeries, testsFor, type TestArea } from '../devtests'
import type { Eval, OwnTest, Player, Text } from '../types'

const AREAS: { id: TestArea; name: Text }[] = [
  { id: 'phys', name: { uz: 'Jismoniy', ru: 'Физические' } },
  { id: 'tech', name: { uz: 'Texnika', ru: 'Техника' } },
  { id: 'body', name: { uz: 'Tana', ru: 'Тело' } },
]
const W: Record<string, Text> = {
  pick: { uz: "Bugun qaysi testlarni o'tkazasiz? Bir nechtasini tanlashingiz mumkin.", ru: 'Какие тесты проводите сегодня? Можно выбрать несколько.' },
  start: { uz: 'Natijalarni yozish', ru: 'Записать результаты' },
  last: { uz: 'Oxirgi marta', ru: 'Последний раз' },
  never: { uz: "Hali o'tkazilmagan", ru: 'Ещё не проводился' },
  due: { uz: 'takrorlash vaqti', ru: 'пора повторить' },
  before: { uz: 'Oldingi', ru: 'Прошлый' },
  first: { uz: 'Birinchi natija', ru: 'Первый результат' },
  back: { uz: 'Testlarni tanlash', ru: 'Выбор тестов' },
  unsaved: { uz: 'Kiritilgan natijalar hali saqlanmadi.', ru: 'Введённые результаты ещё не сохранены.' },
  drop: { uz: 'Saqlamasdan yopish', ru: 'Закрыть без сохранения' },
  own: { uz: "O'z testimni qo'shish", ru: 'Добавить свой тест' },
  ownEdit: { uz: "O'z testimni o'zgartirish", ru: 'Изменить свой тест' },
  stay: { uz: 'Davom etish', ru: 'Продолжить' },
}

/** A test day: pick the tests, write the whole group's results test by test, save everything at once. */
export function TestDay({ players, group, onClose, onSaved }: { players: Player[]; group: string; onClose: () => void; onSaved?: () => void }) {
  const { t, L, lang } = useT()
  const data = useData()
  const today = iso(new Date())
  const lists = Object.fromEntries(players.map((p) => [p.id, evalsOf(data.evals, p.id)]))
  // the stage comes from the group's name; a group without an age in it: the middle player
  const ages = players.map((p) => playerAge(p)).filter((a): a is number => a != null).sort((a, b) => a - b)
  const age = groupAge(group) ?? (ages.length ? ages[Math.floor(ages.length / 2)] : null)
  const band = bandOf(age)
  const ok = testsFor(age, data.ownTests)
  const [date, setDate] = useState(today)
  const [picked, setPicked] = useState<string[]>([])
  const [step, setStep] = useState(-1) // -1 = picking the tests
  const [vals, setVals] = useState<Record<string, string>>({}) // what the coach typed, per date + test + player
  const [leaving, setLeaving] = useState(false)
  const [own, setOwn] = useState<OwnTest | 'new' | null>(null) // the coach's own test being added or changed
  const formRef = useRef<HTMLFormElement>(null)

  const run = allTests(data.ownTests).filter((x) => picked.includes(x.id))
  const def = run[step]
  const key = (test: string, pid: string) => `${date}|${test}|${pid}`
  const saved = (test: string, pid: string) => lists[pid].find((e) => e.date === date)?.tests?.[test]
  const value = (test: string, pid: string) => vals[key(test, pid)] ?? (saved(test, pid) != null ? String(saved(test, pid)) : '')
  const fits = (p: Player) => testsFor(playerAge(p) ?? age, data.ownTests).some((x) => x.id === def.id)
  const num = (raw: string) => (raw.trim() === '' ? null : Number(raw.replace(',', '.')))
  const go = (i: number) => { if (formRef.current!.reportValidity()) { setStep(i); formRef.current!.closest('.modal')?.scrollTo({ top: 0 }) } }
  // false = the window stays open (see back.ts)
  const close = () => { if (!Object.keys(vals).length) return onClose(); setLeaving(true); return false }
  const closeOwn = () => { setOwn(null); return false }
  const ownDone = (x: OwnTest) => { setPicked((l) => [...l.filter((k) => k !== x.id), ...(x.hidden || (own !== 'new' && !l.includes(x.id)) ? [] : [x.id])]); setOwn(null) }

  const save = () => {
    if (!formRef.current!.reportValidity()) return
    update((d) => {
      const evals = [...(d.evals ?? [])]
      for (const p of players) {
        const touched = run.filter((x) => vals[key(x.id, p.id)] !== undefined)
        if (!touched.length) continue
        const id = evalId(p.id, date)
        const i = evals.findIndex((x) => x.id === id)
        const cur: Eval = i >= 0 ? evals[i] : { id, pid: p.id, date }
        const tests = { ...cur.tests }
        for (const x of touched) { const n = num(vals[key(x.id, p.id)]); if (n == null || !isFinite(n)) delete tests[x.id]; else tests[x.id] = n }
        if (i >= 0) evals[i] = { ...cur, tests }
        else if (Object.keys(tests).length) evals.push({ ...cur, tests }) // nothing entered: don't create an empty eval
      }
      return { ...d, evals }
    })
    onSaved?.()
    onClose()
  }
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (step < run.length - 1) go(step + 1); else save() }

  const locked = useTeamLocked()
  if (locked) return <PaywallModal why="team" onClose={onClose} />
  return (
    <Modal title={own ? L(own === 'new' ? W.own : W.ownEdit) : `${t('testDay')} · ${group}`} onClose={own ? closeOwn : close} sheet>
      {own && <OwnTestForm test={own === 'new' ? undefined : own} onDone={ownDone} onCancel={closeOwn} />}
      {!own && leaving && (
        <div className="note" role="alert">
          <b>{L(W.unsaved)}</b>
          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn small" onClick={() => setLeaving(false)}>{L(W.stay)}</button>
            <button className="btn ghost small" onClick={onClose}>{L(W.drop)}</button>
          </div>
        </div>
      )}
      {!own && <form className="form" onSubmit={submit} ref={formRef}>
        {!def ? <>
          <label>{t('date')}<input type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></label>
          <p className="full test-how"><b>{t('ageStage')}: {L(band.name)}.</b> {L(band.focus)}</p>
          <p className="full"><b>{L(W.pick)}</b></p>
          {AREAS.map((a) => (
            <fieldset key={a.id} className="full tp-area">
              <legend>{L(a.name)}</legend>
              <div className="tp-grid">
                {ok.filter((x) => x.area === a.id).map((x) => {
                  const last = lastHeld(Object.values(lists), x.id), due = isDue(last, today)
                  return (
                    <label key={x.id} className="tp-card">
                      <input type="checkbox" checked={picked.includes(x.id)} onChange={(e) => setPicked(e.target.checked ? [...picked, x.id] : picked.filter((k) => k !== x.id))} />
                      <span>
                        <b>{L(x.name)}</b>
                        <small>{L(x.what)}</small>
                        <small className={due ? 'due' : undefined}>{last ? `${L(W.last)}: ${dShort(last, lang)}${due ? ', ' + L(W.due) : ''}` : L(W.never)}</small>
                      </span>
                      {x.own && <button type="button" className="btn ghost small" aria-label={`${L(W.ownEdit)}: ${L(x.name)}`} title={L(W.ownEdit)} onClick={() => setOwn(data.ownTests!.find((o) => o.id === x.id)!)}><Ic n="edit" /></button>}
                    </label>
                  )
                })}
              </div>
            </fieldset>
          ))}
          <div className="full"><button type="button" className="btn ghost small" onClick={() => setOwn('new')}>+ {L(W.own)}</button></div>
          <div className="row full">
            <button type="button" className="btn ghost" onClick={close}>{t('cancel')}</button>
            <button className="btn" disabled={!run.length}>{L(W.start)}{run.length > 0 && ` (${run.length})`}</button>
          </div>
        </> : <>
          {run.length > 1 && <div className="full filters" role="group" aria-label={t('tests')}>
            {run.map((x, i) => <button key={x.id} type="button" aria-pressed={i === step} onClick={() => go(i)}>{L(x.name)} {players.filter((p) => value(x.id, p.id) !== '').length}/{players.length}</button>)}
          </div>}
          <div className="full">
            <h3 className="ev-h">{L(def.name)}, {dShort(date, lang)}</h3>
            <p className="test-how"><b>{L(def.what)}.</b> {L(def.how)}</p>
          </div>
          <div className="full td-list">
            {players.map((p) => {
              const prev = testSeries(lists[p.id], def.id).filter((q) => q.date < date).pop()
              const n = num(value(def.id, p.id))
              const d = prev && n != null && isFinite(n) ? diffText(def, prev.v, n) : null
              return (
                <label key={p.id} className="td-row">
                  <span className="td-who">
                    <span><b>{p.num}</b> {p.name}</span>
                    {prev ? <small>{L(W.before)}: {fmt(prev.v, def.step)} {L(def.unit)} ({dShort(prev.date, lang)})</small> : fits(p) && <small>{L(W.first)}</small>}
                    {d && <small className={d.tr > 0 ? 'up' : d.tr < 0 ? 'down' : undefined}>{d.tr > 0 ? '▲ ' : d.tr < 0 ? '▼ ' : ''}{L(d.text)}</small>}
                  </span>
                  {!fits(p) ? <small className="muted">{t('notForAge')}</small> : <span className="td-in">
                    <input type="number" inputMode="decimal" step={def.step} min={0} max={def.unit.uz === '/10' ? 10 : undefined} value={value(def.id, p.id)} onChange={(e) => setVals({ ...vals, [key(def.id, p.id)]: e.target.value })} aria-label={`${p.name}: ${L(def.name)}`} />
                    <small>{L(def.unit)}</small>
                  </span>}
                </label>
              )
            })}
          </div>
          <div className="row full">
            <button type="button" className="btn ghost" onClick={() => go(step - 1)}>‹ {step ? t('prev') : L(W.back)}</button>
            {step < run.length - 1 && <button type="button" className="btn ghost" onClick={save}><Ic n="check" />{t('save')}</button>}
            <button className="btn">{step < run.length - 1 ? `${t('next')} ›` : t('save')}</button>
          </div>
        </>}
      </form>}
    </Modal>
  )
}
