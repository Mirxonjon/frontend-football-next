import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Avatar } from '../components/Avatar'
import { Ic } from '../components/Icon'
import { ConfirmButton, Modal } from '../components/Modal'
import { ParentButton } from '../components/ParentSend'
import { Stat } from '../components/PlayerCard'
import { iso, parse, uid } from '../dates'
import { useT } from '../hooks'
import { dict, type Key } from '../i18n'
import { feeRow, groupFee, money, ownFee, paysOf, withFee, type FeeRow, type FeeState, type Pay } from '../ledger'
import { pdfName, sheetToPdf } from '../pdf'
import { hasPremium, useAccess, useTeamLocked } from '../premium/access'
import { PaywallModal } from '../premium/Locked'
import { update, useData } from '../store'
import type { LedgerItem, PayHow, Player } from '../types'

const CHIP: Record<FeeState, [string, Key]> = { paid: ['ok', 'fePaid'], part: ['warn', 'fePart'], due: ['bad', 'feDue'], free: ['', 'feFree'], none: ['', 'feNone'] }
const HOW: Record<PayHow, Key> = { cash: 'feCash', card: 'feCard', click: 'feClick', payme: 'fePayme' }
const HOWS = Object.keys(HOW) as PayHow[]
const put = (fn: (l: LedgerItem[]) => LedgerItem[]) => update((d) => ({ ...d, ledger: fn(d.ledger ?? []) }))

/** Fees of one group by month: who has paid, who owes. The coach marks payments by hand. */
export function Fees({ group, players }: { group: string; players: Player[] }) {
  const { t, lang } = useT()
  const l = useData().ledger ?? []
  const access = useAccess()
  const [month, setMonth] = useState(() => iso(new Date()).slice(0, 7))
  const [setting, setSetting] = useState(false)
  const [card, setCard] = useState<string | null>(null)
  const [pdf, setPdf] = useState(false)
  const [pay, setPay] = useState(false)
  const d = parse(month + '-01')
  const title = `${dict[lang].monthsFull[d.getMonth()]} ${d.getFullYear()}`
  const shift = (n: number) => setMonth(iso(new Date(d.getFullYear(), d.getMonth() + n, 1, 12)).slice(0, 7))
  const fee = groupFee(l, group, month)
  const rows = players.map((p) => ({ p, r: feeRow(l, p, month) }))
  const blank = rows.every((x) => x.r.state === 'none')   // nothing to count yet: names only
  const got = l.reduce((a, x) => a + (x.t === 'pay' && x.month === month && x.group === group ? x.sum : 0), 0)
  const left = rows.reduce((a, x) => a + x.r.left, 0)
  const due = rows.filter((x) => x.r.left > 0)
  const sum = (n: number) => `${money(n)} ${t('feSom')}`
  const paid = (p: Player, r: FeeRow) => put((x) => [...x, { id: uid(), t: 'pay', player: p.id, group, month, sum: r.left, date: iso(new Date()), how: 'cash' }])
  const open = rows.find((x) => x.p.id === card)
  return (
    <div className="panel fe">
      <div className="head">
        <div className="month-nav">
          <button className="btn ghost small" onClick={() => shift(-1)} aria-label={t('prev')}>‹</button>
          <b>{title}</b>
          <button className="btn ghost small" onClick={() => shift(1)} aria-label={t('next')}>›</button>
        </div>
        {fee !== undefined && <button className="btn ghost small" onClick={() => setSetting(true)}><Ic n="edit" />{`${t('feMonthly')}: ${sum(fee)}`}</button>}
      </div>
      {fee === undefined && <div className="note note-act"><span>{t('feEs')}</span><button className="btn small" onClick={() => setSetting(true)}>{t('feSet')}</button></div>}
      {!blank && <div className="pc-stats">
        <Stat big={money(got)} label={`${t('feGot')}, ${t('feSom')}`} />
        <Stat big={money(left)} label={`${t('feLeft')}, ${t('feSom')}`} />
        <Stat big={`${rows.filter((x) => x.r.state === 'paid').length} / ${rows.filter((x) => x.r.fee || x.r.paid).length}`} label={t('fePaidN')} />
      </div>}
      <ul className="att-list">
        {rows.map(({ p, r }) => (
          <li key={p.id} className="fe-row">
            <button className="att-who" onClick={() => setCard(p.id)} title={t('feOpen')}>
              <Avatar p={p} size={36} />
              <span className="att-name"><b>{p.name}</b><small>{r.fee ? (r.state === 'part' ? `${sum(r.paid)} / ${sum(r.fee)}` : sum(r.fee)) : r.paid ? sum(r.paid) : '—'}{r.left > 0 && <span className={'chip ' + CHIP[r.state][0]}>{t(CHIP[r.state][1])}</span>}</small></span>
            </button>
            {r.left > 0 ? <button className="btn small" onClick={() => paid(p, r)}><Ic n="check" />{t('feMark')}</button> : <span className={'chip ' + CHIP[r.state][0]}>{t(CHIP[r.state][1])}</span>}
          </li>
        ))}
      </ul>
      {!blank && <div className="row mt-tools">
        {due.length > 0 && <ParentButton label={t('feRemind')} players={players} news={() => ({ type: 'fee', ref: month, items: due.map((x) => ({ player: x.p.id, sum: x.r.left })) })} />}
        <button className="btn ghost small" disabled={pdf} onClick={() => (hasPremium(access) ? setPdf(true) : setPay(true))}><Ic n="file" />{t('fePdf')}{!hasPremium(access) && <Ic n="lock" />}</button>
      </div>}
      <p className="muted small-note">{t('feNote')}</p>
      {setting && <FeeForm title={`${t('feMonthly')}: ${group}`} from={title} value={fee} onClose={() => setSetting(false)} onSave={(v) => put((x) => withFee(x, uid(), { group }, month, v))} />}
      {open && <PlayerFees p={open.p} r={open.r} month={month} title={title} onClose={() => setCard(null)} />}
      {pay && <PaywallModal why="generic" title={t('fePdf')} onClose={() => setPay(false)} />}
      {pdf && <FeesPdf group={group} title={title} month={month} rows={rows} got={got} left={left} onDone={() => setPdf(false)} />}
    </div>
  )
}

const SumInput = ({ value, onChange, min = 0 }: { value: string; onChange: (v: string) => void; min?: number }) =>
  <input type="number" inputMode="numeric" min={min} max={1e9} step={1} value={value} onChange={(e) => onChange(e.target.value)} placeholder="300000" required />

function FeeForm({ title, from, value, onSave, onClose }: { title: string; from: string; value?: number; onSave: (v: number) => void; onClose: () => void }) {
  const { t } = useT()
  const [v, setV] = useState(value === undefined ? '' : String(value))
  const locked = useTeamLocked()
  if (locked) return <PaywallModal why="team" onClose={onClose} />
  return (
    <Modal title={title} onClose={onClose}>
      <form className="form" onSubmit={(e) => { e.preventDefault(); onSave(Math.round(Number(v))); onClose() }}>
        <label className="full">{t('feSum')}<SumInput value={v} onChange={setV} /></label>
        <p className="muted small-note full">{t('feFrom').replace('{m}', from)}</p>
        <div className="row full"><button type="button" className="btn ghost" onClick={onClose}>{t('cancel')}</button><button className="btn">{t('save')}</button></div>
      </form>
    </Modal>
  )
}

/** One player's month: payments received, and the player's own fee (discount or free place). */
function PlayerFees({ p, r, month, title, onClose }: { p: Player; r: FeeRow; month: string; title: string; onClose: () => void }) {
  const { t, months } = useT()
  const l = useData().ledger ?? []
  const own = ownFee(l, p.id, month)
  const [sum, setSum] = useState(r.left ? String(r.left) : '')
  const [date, setDate] = useState(iso(new Date()))
  const [how, setHow] = useState<PayHow>('cash')
  const [fee, setFee] = useState(own === undefined ? '' : String(own))
  useEffect(() => { setSum(r.left ? String(r.left) : '') }, [r.left])
  const add = (e: React.FormEvent) => { e.preventDefault(); put((x) => [...x, { id: uid(), t: 'pay', player: p.id, group: p.group, month, sum: Math.round(Number(sum)), date, how }]) }
  const pays = paysOf(l, p.id, month).sort((a, b) => (a.date ?? '').localeCompare(b.date ?? ''))
  const line = (x: Pay) => { const d = x.date ? parse(x.date) : null; return `${d ? `${d.getDate()} ${months[d.getMonth()]} · ` : ''}${t(HOW[x.how ?? 'cash'])}` }
  return (
    <Modal title={`${p.name} · ${title}`} onClose={onClose}>
      <p className="row fe-sum"><span className={'chip ' + CHIP[r.state][0]}>{t(CHIP[r.state][1])}</span>{!!r.fee && <span>{t('feMonthly')}: <b>{money(r.fee)} {t('feSom')}</b></span>}{r.left > 0 && r.paid > 0 && <span>{t('feLeft')}: <b>{money(r.left)} {t('feSom')}</b></span>}</p>
      {pays.length > 0 && <ul className="att-list">{pays.map((x) => (
        <li key={x.id} className="pr-row"><span><b>{money(x.sum)} {t('feSom')}</b><small className="muted">{line(x)}</small></span><ConfirmButton label={t('del')} confirmLabel={t('feDelSure')} onConfirm={() => put((y) => y.filter((z) => z.id !== x.id))} /></li>
      ))}</ul>}
      <form className="form" onSubmit={add}>
        <h3 className="full pf-h">{t('feAdd')}</h3>
        <label className="full">{t('feSum')}<SumInput value={sum} onChange={setSum} min={1} /></label>
        <label>{t('date')}<input type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></label>
        <label>{t('feHow')}<select value={how} onChange={(e) => setHow(e.target.value as PayHow)}>{HOWS.map((h) => <option key={h} value={h}>{t(HOW[h])}</option>)}</select></label>
        <div className="row full"><button className="btn">{t('feAddBtn')}</button></div>
      </form>
      <form className="form" onSubmit={(e) => { e.preventDefault(); put((x) => withFee(x, uid(), { player: p.id }, month, Math.round(Number(fee)))) }}>
        <h3 className="full pf-h">{t('feOwn')}</h3>
        <p className="muted small-note full">{t('feOwnHint').replace('{m}', title)}</p>
        <label className="full">{t('feSum')}<SumInput value={fee} onChange={setFee} /></label>
        <div className="row full">
          {own !== undefined && <button type="button" className="btn ghost" onClick={() => { put((x) => withFee(x, uid(), { player: p.id }, month)); setFee('') }}>{t('feLikeGroup')}</button>}
          <button className="btn ghost">{t('save')}</button>
        </div>
      </form>
    </Modal>
  )
}

function FeesPdf({ group, title, month, rows, got, left, onDone }: { group: string; title: string; month: string; rows: { p: Player; r: FeeRow }[]; got: number; left: number; onDone: () => void }) {
  const { t } = useT()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => { void sheetToPdf(ref.current!, pdfName(`${group}-${t('feTab')}-${month}`)).catch(() => { /* the coach can press again */ }).finally(onDone) }, [])
  return createPortal(
    <div className="print-sheet pdf-render rep" ref={ref}>
      <header className="ps-head"><div className="ps-small">Pro Football</div><h1>{t('feTab')}: {group}</h1><p>{title}</p></header>
      <section>
        <table className="rep-tests">
          <thead><tr><th>{t('pname')}</th><th>{t('feMonthly')}</th><th>{t('feGot')}</th><th>{t('feLeft')}</th><th>{t('feState')}</th></tr></thead>
          <tbody>{rows.map(({ p, r }) => <tr key={p.id}><td>{p.num}. {p.name}</td><td>{r.fee === undefined ? '—' : money(r.fee)}</td><td>{money(r.paid)}</td><td>{money(r.left)}</td><td>{t(CHIP[r.state][1])}</td></tr>)}</tbody>
        </table>
      </section>
      <section><p><b>{t('feGot')}: {money(got)} {t('feSom')}</b> · {t('feLeft')}: {money(left)} {t('feSom')}</p></section>
    </div>, document.body)
}
