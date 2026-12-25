import { useState } from 'react'
import { Modal } from './Modal'
import { useT } from '../hooks'
import { firstFormat, resize, shapesOf } from '../match'
import { SizePick } from './MatchPitch'
import { getData, setPrefs, update } from '../store'
import { iso, uid } from '../dates'
import { useTeamLocked } from '../premium/access'
import { PaywallModal } from '../premium/Locked'
import type { Match } from '../types'

export function MatchForm({ match, group, onClose }: { match?: Match; group: string; onClose: () => void }) {
  const { t } = useT()
  const [f, setF] = useState<Pick<Match, 'rival' | 'date' | 'time' | 'place' | 'home' | 'kind' | 'size' | 'periods' | 'len'>>(
    match ?? { rival: '', date: iso(new Date()), time: '10:00', place: '', home: true, kind: 'friendly', ...firstFormat(group, getData().matches ?? [], getData().players.filter((p) => p.group === group).length) })
  const set = (p: Partial<typeof f>) => setF({ ...f, ...p })

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const id = match?.id ?? uid()
    const { rival, date, time, place, home, kind, size, periods, len } = f
    const edit = { rival: rival.trim(), date, time, place: place?.trim(), home, kind, size, periods, len }
    update((d) => {
      const list = d.matches ?? []
      if (!match) return { ...d, matches: [...list, { id, group, ...edit, formation: shapesOf(size)[0], lineup: Array<string | null>(size).fill(null), events: [] }] }
      return { ...d, matches: list.map((x) => (x.id !== id ? x : { ...resize(x, size), ...edit })) }
    })
    if (!match) setPrefs({ match: id })
    onClose()
  }

  const locked = useTeamLocked()
  if (locked) return <PaywallModal why="team" onClose={onClose} />
  return (
    <Modal title={t(match ? 'mtEdit' : 'mtNew')} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label className="full">{t('mtRival')}<input value={f.rival} onChange={(e) => set({ rival: e.target.value })} placeholder={t('mtRivalPh')} maxLength={100} required autoFocus /></label>
        <label>{t('date')}<input type="date" value={f.date} onChange={(e) => set({ date: e.target.value })} required /></label>
        <label>{t('time')}<input type="time" value={f.time ?? ''} onChange={(e) => set({ time: e.target.value })} /></label>
        <label>{t('mtKind')}
          <select value={f.kind} onChange={(e) => set({ kind: e.target.value as Match['kind'] })}><option value="friendly">{t('mtFriendly')}</option><option value="league">{t('mtLeague')}</option><option value="cup">{t('mtCup')}</option></select>
        </label>
        <label>{t('mtWhere')}
          <select value={f.home ? 'h' : 'a'} onChange={(e) => set({ home: e.target.value === 'h' })}><option value="h">{t('mtHome')}</option><option value="a">{t('mtAway')}</option></select>
        </label>
        <label className="full">{t('kPlace')}<input value={f.place ?? ''} onChange={(e) => set({ place: e.target.value })} placeholder={t('kPlacePh')} maxLength={200} /></label>
        <div className="full"><span className="label">{t('mtSize')}</span><SizePick value={f.size} onPick={(size) => set({ size })} />
          {!match && <p className="muted small-note">{t('mtFormatHint')}</p>}</div>
        <div className="full mt-format">
          <label>{t('mtPeriods')}
            <select value={f.periods} onChange={(e) => set({ periods: Number(e.target.value) })}>{[1, 2, 3, 4].map((n) => <option key={n}>{n}</option>)}</select>
          </label>
          <label>{t('mtLen')}<input type="number" inputMode="numeric" min={1} max={60} value={f.len || ''} onChange={(e) => set({ len: Math.round(Number(e.target.value)) })} required /></label>
        </div>
        <div className="row full">
          <button type="button" className="btn ghost" onClick={onClose}>{t('cancel')}</button>
          <button className="btn">{t('save')}</button>
        </div>
      </form>
    </Modal>
  )
}
