import { useState } from 'react'
import { ConfirmButton } from './Modal'
import { useT } from '../hooks'
import { update, useData } from '../store'
import { uid } from '../dates'
import { TESTS, UNITS, sameName } from '../devtests'
import type { OwnTest, Text } from '../types'

const W: Record<string, Text> = {
  name: { uz: 'Test nomi', ru: 'Название теста' },
  namePh: { uz: "Masalan: 20 m to'p bilan yugurish", ru: 'Например: бег 20 м с мячом' },
  area: { uz: "Bo'limi", ru: 'Раздел' },
  phys: { uz: 'Jismoniy', ru: 'Физические' },
  tech: { uz: 'Texnika', ru: 'Техника' },
  unit: { uz: "Nimada o'lchanadi", ru: 'В чём измеряется' },
  better: { uz: 'Qaysi natija yaxshi', ru: 'Какой результат лучше' },
  low: { uz: "Kami yaxshi (masalan, tezroq yugurish)", ru: 'Чем меньше, тем лучше (например, время бега)' },
  high: { uz: "Ko'pi yaxshi (masalan, uzoqroq sakrash)", ru: 'Чем больше, тем лучше (например, дальность прыжка)' },
  how: { uz: "Qanday o'tkaziladi (ixtiyoriy)", ru: 'Как проводится (необязательно)' },
  howPh: { uz: "Masalan: 2 urinish, yaxshisi yoziladi", ru: 'Например: 2 попытки, записывается лучшая' },
  locked: { uz: "Bu test bo'yicha natijalar bor, shuning uchun o'lchov birligi o'zgarmaydi.", ru: 'По этому тесту уже есть результаты, поэтому единицу измерения менять нельзя.' },
  taken: { uz: "Bunday nomli test bor. Boshqa nom yozing.", ru: 'Тест с таким названием уже есть. Напишите другое.' },
  hide: { uz: "Ro'yxatdan olib tashlash", ru: 'Убрать из списка' },
  hideYes: { uz: 'Ha, olib tashlash', ru: 'Да, убрать' },
  hideHint: { uz: "Olib tashlasangiz, bolalarning eski natijalari saqlanib qoladi.", ru: 'Старые результаты детей сохранятся.' },
}

/** The coach's own test: name, area, unit and which result is better. */
export function OwnTestForm({ test, onDone, onCancel }: { test?: OwnTest; onDone: (saved: OwnTest) => void; onCancel: () => void }) {
  const { t, L } = useT()
  const data = useData()
  const own = data.ownTests ?? []
  const [f, setF] = useState<OwnTest>(test ?? { id: 'o' + uid(), name: '', area: 'phys', unit: 's', better: 'low' })
  const [err, setErr] = useState(false)
  const locked = !!test && (data.evals ?? []).some((e) => e.tests?.[test.id] != null)
  const put = (x: OwnTest) => { if (update((d) => ({ ...d, ownTests: [...(d.ownTests ?? []).filter((y) => y.id !== x.id), x] }))) onDone(x) }
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const name = f.name.trim()
    if (!name) return
    if (TESTS.some((x) => !x.off && (sameName(x.name.uz, name) || sameName(x.name.ru, name))) || own.some((x) => !x.hidden && x.id !== f.id && sameName(x.name, name))) { setErr(true); return }
    // the same test added again after it was taken off the list: its old results come back with it
    const before = test ? undefined : own.find((x) => x.hidden && x.unit === f.unit && sameName(x.name, name))
    const { how, hidden: _hidden, ...rest } = f
    put({ ...rest, id: before?.id ?? f.id, name, ...(how?.trim() ? { how: how.trim() } : {}) })
  }
  return (
    <form className="form" onSubmit={submit}>
      <label className="full">{L(W.name)}<input value={f.name} onChange={(e) => { setF({ ...f, name: e.target.value }); setErr(false) }} placeholder={L(W.namePh)} maxLength={80} required autoFocus={!test} aria-invalid={err} /></label>
      {err && <p className="note err full" role="alert">{L(W.taken)}</p>}
      <label>{L(W.area)}<select value={f.area} onChange={(e) => setF({ ...f, area: e.target.value as OwnTest['area'] })}><option value="phys">{L(W.phys)}</option><option value="tech">{L(W.tech)}</option></select></label>
      <label>{L(W.unit)}<select value={f.unit} disabled={locked} onChange={(e) => { const unit = e.target.value as OwnTest['unit']; setF({ ...f, unit, better: unit === 's' ? 'low' : 'high' }) }}>
        {(Object.keys(UNITS) as OwnTest['unit'][]).map((u) => <option key={u} value={u}>{L(UNITS[u].name)}</option>)}
      </select></label>
      {locked && <p className="muted small-note full">{L(W.locked)}</p>}
      <label className="full">{L(W.better)}<select value={f.better} onChange={(e) => setF({ ...f, better: e.target.value as OwnTest['better'] })}><option value="low">{L(W.low)}</option><option value="high">{L(W.high)}</option></select></label>
      <label className="full">{L(W.how)}<textarea rows={3} value={f.how ?? ''} onChange={(e) => setF({ ...f, how: e.target.value })} placeholder={L(W.howPh)} maxLength={500} /></label>
      {test && <p className="muted small-note full">{L(W.hideHint)}</p>}
      <div className="row full">
        {test && <ConfirmButton label={L(W.hide)} confirmLabel={L(W.hideYes)} onConfirm={() => put({ ...test, hidden: true })} />}
        <button type="button" className="btn ghost" onClick={onCancel}>{t('cancel')}</button>
        <button className="btn">{t('save')}</button>
      </div>
    </form>
  )
}
