import { useMemo, useState } from 'react'
import { Modal } from './Modal'
import { useT } from '../hooks'
import { update, useData } from '../store'
import { uid } from '../dates'
import { allGroups } from '../groups'
import { parsePlayers } from '../playerList'
import { useTeamLocked } from '../premium/access'
import { PaywallModal } from '../premium/Locked'

/** Add the whole team at once: one player per line, typed or pasted from a chat. */
export function PlayerList({ group: first, onClose }: { group: string; onClose: (group?: string) => void }) {
  const { t } = useT()
  const data = useData()
  const [group, setGroup] = useState(first)
  const [text, setText] = useState('')
  // what the coach ticked by hand; a repeated name is off until then
  const [picked, setPicked] = useState<Record<string, boolean>>({})
  const rows = useMemo(() => parsePlayers(text, data.players.filter((p) => p.group === group)), [text, group, data.players])
  const key = (i: number) => `${i}:${rows[i].name}`
  const on = (i: number) => picked[key(i)] ?? !rows[i].dup
  const list = rows.filter((_, i) => on(i))

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!list.length) return
    const saved = update((d) => ({
      ...d,
      groups: d.groups.includes(group) ? d.groups : [...d.groups, group],
      players: [...d.players, ...list.map((r) => ({ id: uid(), name: r.name, num: r.num, pos: 'MF' as const, group, ...(r.born ? { born: r.born } : {}) }))],
    }))
    if (saved) onClose(group)
  }

  const locked = useTeamLocked()
  if (locked) return <PaywallModal why="team" onClose={() => onClose()} />
  return (
    <Modal title={t('plTitle')} onClose={() => onClose()} sheet>
      <form className="form" onSubmit={submit}>
        <label className="full">{t('group')}<select value={group} onChange={(e) => setGroup(e.target.value)}>{allGroups(data.groups).map((g) => <option key={g}>{g}</option>)}</select></label>
        <label className="full">{t('plNames')}<textarea rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder={'7 Aziz Karimov\n10 Bobur Aliyev\nSardor Mirzayev'} autoFocus /></label>
        <p className="full muted small-note">{t('plHint')}</p>
        {rows.length > 0 && (
          <ul className="full pr-list">
            {rows.map((r, i) => (
              <li key={key(i)}>
                <label className="check">
                  <input type="checkbox" checked={on(i)} onChange={(e) => setPicked({ ...picked, [key(i)]: e.target.checked })} />
                  <span><b>{r.num}</b> {r.name}{r.born ? `, ${r.born}` : ''}</span>
                  {r.dup && <span className="chip warn">{t('plDup')}</span>}
                </label>
              </li>
            ))}
          </ul>
        )}
        <div className="row full">
          <button type="button" className="btn ghost" onClick={() => onClose()}>{t('cancel')}</button>
          <button className="btn" disabled={!list.length}>{t('plSave').replace('{n}', String(list.length))}</button>
        </div>
      </form>
    </Modal>
  )
}
