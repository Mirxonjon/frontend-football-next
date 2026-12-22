import { useEffect, useState } from 'react'
import { Ic } from './Icon'
import { ConfirmButton, Modal } from './Modal'
import { TgIcon } from './TgWelcome'
import { useT } from '../hooks'
import { hasPremium, useAccess } from '../premium/access'
import { PaywallModal } from '../premium/Locked'
import { inviteParent, parentLink, previewNews, removeParent, sendNews, statusOf, useParents, type ParentDraft, type ParentNews } from '../parents'
import type { Player } from '../types'

/** A button that opens the "send to parents" window (Premium). */
export function ParentButton({ news, players, label }: { news: () => ParentNews; players: Player[]; label: string }) {
  const { t } = useT()
  const access = useAccess()
  const [open, setOpen] = useState(false)
  return (
    <>
      <button className="btn ghost small" onClick={() => setOpen(true)}><TgIcon />{label}{!hasPremium(access) && <Ic n="lock" />}</button>
      {open && (hasPremium(access)
        ? <ParentSend news={news()} players={players} onClose={() => setOpen(false)} />
        : <PaywallModal why="generic" title={t('prTitle')} onClose={() => setOpen(false)} />)}
    </>
  )
}

/** The texts the parents will get; nothing leaves until the coach presses "Send". */
function ParentSend({ news, players, onClose }: { news: ParentNews; players: Player[]; onClose: () => void }) {
  const { t } = useT()
  const [list, setList] = useState<ParentDraft[]>()
  const [on, setOn] = useState<Set<string>>(new Set())
  const [state, setState] = useState<'' | 'busy' | 'err' | 'limit'>('')
  const [done, setDone] = useState<{ sent: number; blocked: number; failed: number }>()
  useEffect(() => {
    previewNews(news).then((l) => {
      setList(l)
      setOn(new Set(l.filter((x) => !x.sentAt).map((x) => x.player)))
    }).catch(() => setState('err'))
  }, [])
  const name = (id: string) => players.find((p) => p.id === id)?.name ?? '—'
  const without = news.items.filter((i) => list && !list.some((x) => x.player === i.player)).flatMap((i) => players.find((p) => p.id === i.player) ?? [])
  const toggle = (id: string) => setOn((s) => { const n = new Set(s); if (!n.delete(id)) n.add(id); return n })
  const send = () => {
    setState('busy')
    sendNews({ ...news, items: news.items.filter((i) => on.has(i.player)) }).then((r) => { setDone(r); setState('') }).catch((e) => setState(statusOf(e) === 429 ? 'limit' : 'err'))
  }
  return (
    <Modal title={t('prTitle')} onClose={onClose} sheet footer={!done && !!list?.length && <button className="btn" disabled={!on.size || state === 'busy'} onClick={send}>{state === 'busy' ? '…' : `${t('prSend')} (${on.size})`}</button>}>
      {state === 'err' && <p className="note err" role="alert">{t('prErr')}</p>}
      {state === 'limit' && <p className="note err" role="alert">{t('prLimit')}</p>}
      {!list && !state && <p className="muted">{t('prLoading')}</p>}
      {done ? (
        <div className="list">
          <p className="note ok" role="status">{t('prSent').replace('{n}', String(done.sent))}</p>
          {done.blocked > 0 && <p className="note">{t('prBlockedN').replace('{n}', String(done.blocked))}</p>}
          {done.failed > 0 && <p className="note err">{t('prFailedN').replace('{n}', String(done.failed))}</p>}
        </div>
      ) : list && <>
        {list.length > 0 && <p className="muted small-note">{t('prCheck')}</p>}
        <ul className="pr-list">
          {list.map((x) => (
            <li key={x.player}>
              <label><input type="checkbox" checked={on.has(x.player)} onChange={() => toggle(x.player)} /><b>{name(x.player)}</b>
                {x.blocked >= x.parents ? <span className="chip bad">{t('prBlocked')}</span> : x.sentAt && <span className="chip ok">{t('prWas')}</span>}</label>
              <p>{x.text}</p>
            </li>
          ))}
        </ul>
        {without.length > 0 && (
          <section>
            <h3 className="label">{t('prWithout')} <small className="muted">{without.length}</small></h3>
            {!list.length && <p className="muted small-note">{t('prNone')}</p>}
            <ul className="att-list">{without.map((p) => <li key={p.id} className="pr-row"><span>{p.num}. {p.name}</span><InviteButton player={p} /></li>)}</ul>
          </section>
        )}
      </>}
    </Modal>
  )
}

/** Makes the player's own link and hands it over: the phone's share sheet, or the clipboard. */
function InviteButton({ player }: { player: Player }) {
  const { t } = useT()
  const [state, setState] = useState<'' | 'busy' | 'err' | 'full'>('')
  const [link, setLink] = useState('')
  const [copied, setCopied] = useState(false)
  const text = t('prInviteText').replace('{n}', player.name)
  const make = () => { setState('busy'); inviteParent(player.id).then((r) => { setLink(parentLink(r.code)); setState('') }).catch((e) => setState(statusOf(e) === 409 ? 'full' : 'err')) }
  const copy = () => navigator.clipboard?.writeText(`${text}\n${link}`).then(() => setCopied(true)).catch(() => { /* the link is on the screen */ })
  if (!link) return <button className="btn ghost small" disabled={state === 'busy'} onClick={make}><Ic n="link" />{state === 'busy' ? '…' : state === 'err' ? t('prErrShort') : state === 'full' ? t('prFull') : t('prInvite')}</button>
  return (
    <div className="pr-link">
      <input readOnly value={link} aria-label={t('prInvite')} onFocus={(e) => e.target.select()} />
      <div className="row">
        <button className="btn ghost small" onClick={copy}>{copied ? t('prCopied') : t('prCopy')}</button>
        <a className="btn small" target="_blank" rel="noopener noreferrer" href={`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}`}><TgIcon />{t('prShare')}</a>
      </div>
      <p className="muted small-note">{t('prLinkHint')}</p>
    </div>
  )
}

/** On the player's card: who follows this player in Telegram, and the link for a new parent. */
export function ParentLinks({ player }: { player: Player }) {
  const { t } = useT()
  const access = useAccess()
  const { map, reload } = useParents()
  const [pay, setPay] = useState(false)
  const list = map?.[player.id] ?? []
  return (
    <section>
      <h3>{t('prCard')}</h3>
      <p className="muted small-note">{t('prCardHint')}</p>
      {list.length > 0 && <ul className="att-list">{list.map((x) => (
        <li key={x.id} className="pr-row"><span>{x.name || t('prParent')} {x.blocked && <span className="chip bad">{t('prBlocked')}</span>}</span>
          <ConfirmButton label={t('prRemove')} confirmLabel={t('yes')} onConfirm={() => { removeParent(x.id).then(reload).catch(() => { /* stays in the list */ }) }} /></li>
      ))}</ul>}
      {list.length < 2 && (hasPremium(access) ? <InviteButton player={player} /> : <button className="btn ghost small" onClick={() => setPay(true)}><Ic n="link" />{t('prInvite')}<Ic n="lock" /></button>)}
      {pay && <PaywallModal why="generic" title={t('prCard')} onClose={() => setPay(false)} />}
    </section>
  )
}
