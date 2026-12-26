import { useRef, useState } from 'react'
import { Modal, ConfirmButton } from './Modal'
import { Avatar, photoFromFile } from './Avatar'
import { useT } from '../hooks'
import { update, useData } from '../store'
import { uid } from '../dates'
import { allGroups } from '../groups'
import { freeNum } from '../playerList'
import { useTeamLocked } from '../premium/access'
import { PaywallModal } from '../premium/Locked'
import type { Player } from '../types'

const POS = ['GK', 'DF', 'MF', 'FW'] as const

/** Add / edit a player's whole profile: photo, personal data, football data, contacts, health. */
export function PlayerForm({ player, group, onClose }: { player?: Player; group: string; onClose: () => void }) {
  const { t } = useT()
  const data = useData()
  const year = new Date().getFullYear()
  const [f, setF] = useState<Player>(() => player ?? { id: uid(), name: '', num: freeNum(data.players.filter((p) => p.group === group).map((p) => p.num)), pos: 'MF', group })
  const [birth, setBirth] = useState(player?.birth ?? '')
  const [born, setBorn] = useState(player?.born && !player.birth ? String(player.born) : '')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const file = useRef<HTMLInputElement>(null)
  const more = useRef<HTMLDetailsElement>(null)
  const set = <K extends keyof Player>(k: K, v: Player[K]) => setF((x) => ({ ...x, [k]: v }))
  const txt = (k: 'phone' | 'parentName' | 'parentPhone' | 'school' | 'medical' | 'emergency' | 'note' | 'joined') => ({
    value: (f[k] as string | undefined) ?? '',
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k, e.target.value),
  })

  const pick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fl = e.target.files?.[0]
    e.target.value = ''
    if (!fl) return
    setBusy(true); setErr('')
    try { set('photo', await photoFromFile(fl)) } catch { setErr(t('photoErr')) } finally { setBusy(false) }
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const next: Player = { ...f, name: f.name.trim() }
    // drop empty strings so the record stays small
    for (const k of ['phone', 'parentName', 'parentPhone', 'school', 'medical', 'emergency', 'note', 'joined', 'parent'] as const) {
      const v = next[k]
      if (typeof v === 'string' && !v.trim()) delete next[k]; else if (typeof v === 'string') next[k] = v.trim()
    }
    if (birth) { next.birth = birth; next.born = Number(birth.slice(0, 4)) }
    else { delete next.birth; const b = Number(born); if (b >= year - 60 && b <= year - 3) next.born = b; else delete next.born }
    if (!next.pos2 || next.pos2 === next.pos) delete next.pos2
    if (!next.foot) delete next.foot
    if (!next.sex) delete next.sex
    if (!next.photo) delete next.photo
    // the old one-line parent field moves into the new fields
    if (next.parent && (next.parentName || next.parentPhone)) delete next.parent
    update((d) => ({
      ...d,
      groups: d.groups.includes(next.group) ? d.groups : [...d.groups, next.group],
      players: player ? d.players.map((p) => (p.id === next.id ? next : p)) : [...d.players, next],
    }))
    onClose()
  }
  const remove = () => {
    if (player) update((d) => ({ ...d, players: d.players.filter((p) => p.id !== player.id), evals: (d.evals ?? []).filter((e) => e.pid !== player.id) }))
    onClose()
  }

  const locked = useTeamLocked()
  if (locked) return <PaywallModal why="team" onClose={onClose} />
  return (
    <Modal title={player ? t('editProfile') : t('addPlayer')} onClose={onClose} sheet>
      <form className="form pf-form" onSubmit={submit}>
        <label className="full">{t('fullName')}<input id="fp-name" value={f.name} onChange={(e) => set('name', e.target.value)} required autoFocus={!player} /></label>
        <label>{t('num')}<input id="fp-num" type="number" min={1} max={99} value={f.num} onChange={(e) => set('num', Number(e.target.value))} /></label>
        <label>{t('group')}<select id="fp-group" value={f.group} onChange={(e) => set('group', e.target.value)}>{allGroups(data.groups).map((g) => <option key={g}>{g}</option>)}</select></label>
        <label>{t('pos')}<select id="fp-pos" value={f.pos} onChange={(e) => set('pos', e.target.value as Player['pos'])}>{POS.map((p) => <option key={p} value={p}>{t(('pos_' + p) as 'pos_GK')}</option>)}</select></label>

        {/* a wrong value inside a closed part would stop saving without a word: open it */}
        <details ref={more} className="full pf-more" open={!!player} onInvalidCapture={() => { if (more.current) more.current.open = true }}>
          <summary>{t('pfMore')}</summary>
          <div className="form">
          <div className="full pf-photo">
            <Avatar p={f} size={88} />
            <div className="pf-photo-btns">
              <button type="button" className="btn ghost small" disabled={busy} onClick={() => file.current?.click()}>{busy ? '⏳' : f.photo ? t('photoChange') : t('photoAdd')}</button>
              {f.photo && <button type="button" className="btn ghost small danger" onClick={() => set('photo', undefined)}>{t('photoRemove')}</button>}
              <small className="muted">{t('photoHint')}</small>
              {err && <small className="note err">{err}</small>}
            </div>
            <input ref={file} type="file" accept="image/*" hidden onChange={pick} />
          </div>
          <h3 className="full pf-h">{t('secPersonal')}</h3>
          <label>{t('birthDate')}<input id="fp-birth" type="date" value={birth} max={`${year - 3}-12-31`} onChange={(e) => setBirth(e.target.value)} /></label>
          {!birth && <label>{t('bornYear')}<input id="fp-born" type="number" inputMode="numeric" min={year - 60} max={year - 3} placeholder={String(year - 10)} value={born} onChange={(e) => setBorn(e.target.value)} /></label>}
          <label>{t('sex')}<select id="fp-sex" value={f.sex ?? ''} onChange={(e) => set('sex', (e.target.value || undefined) as Player['sex'])}><option value="">—</option><option value="m">{t('sexM')}</option><option value="f">{t('sexF')}</option></select></label>
          <label>{t('school')}<input {...txt('school')} placeholder={t('schoolPh')} /></label>
          <label>{t('playerPhone')}<input type="tel" {...txt('phone')} /></label>

          <h3 className="full pf-h">{t('secFootball')}</h3>
          <label>{t('pos2')}<select value={f.pos2 ?? ''} onChange={(e) => set('pos2', (e.target.value || undefined) as Player['pos2'])}><option value="">—</option>{POS.map((p) => <option key={p} value={p}>{t(('pos_' + p) as 'pos_GK')}</option>)}</select></label>
          <label>{t('foot')}<select id="fp-foot" value={f.foot ?? ''} onChange={(e) => set('foot', (e.target.value || undefined) as Player['foot'])}><option value="">—</option><option value="R">{t('footR')}</option><option value="L">{t('footL')}</option><option value="B">{t('footB')}</option></select></label>
          <label>{t('joined')}<input type="date" {...txt('joined')} /></label>

          <h3 className="full pf-h">{t('secContacts')}</h3>
          {f.parent && !f.parentName && !f.parentPhone && <p className="full muted small-note">{t('parentContact')}: {f.parent}</p>}
          <label>{t('parentName')}<input {...txt('parentName')} placeholder={t('parentNamePh')} /></label>
          <label>{t('parentPhone')}<input type="tel" {...txt('parentPhone')} placeholder="+998 90 123 45 67" /></label>
          <label className="full">{t('emergency')}<input {...txt('emergency')} placeholder={t('emergencyPh')} /></label>

          <h3 className="full pf-h">{t('secHealth')}</h3>
          <label className="full">{t('medical')}<textarea rows={2} {...txt('medical')} placeholder={t('medicalPh')} /></label>
          <label className="full">{t('aboutPlayer')}<textarea rows={2} {...txt('note')} placeholder={t('aboutPh')} /></label>
          </div>
        </details>

        <div className="row full">
          {player && <ConfirmButton label={t('del')} confirmLabel={t('yes')} onConfirm={remove} />}
          <button type="button" className="btn ghost" onClick={onClose}>{t('cancel')}</button>
          <button className="btn" disabled={busy}>{t('save')}</button>
        </div>
      </form>
    </Modal>
  )
}
