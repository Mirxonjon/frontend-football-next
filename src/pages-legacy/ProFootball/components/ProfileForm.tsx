import { useRef, useState } from 'react'
import { Modal } from './Modal'
import { photoFromFile } from './Avatar'
import { Ic } from './Icon'
import { useT } from '../hooks'
import type { Key } from '../i18n'
import { initials, saveProfile, useProfile } from '../profile'
import type { CoachProfile, CoachRole } from '../types'

export const ROLES: CoachRole[] = ['head', 'assist', 'youth', 'gk', 'fit', 'other']
export const ROLE_KEY: Record<CoachRole, Key> = { head: 'roleHead', assist: 'roleAssist', gk: 'roleGk', fit: 'roleFit', youth: 'roleYouth', other: 'roleOther' }
const LICENCES = ['AFC Grassroots', 'AFC C', 'AFC B', 'AFC A', 'AFC Pro', 'UEFA C', 'UEFA B', 'UEFA A', 'UEFA Pro', 'RFS C', 'RFS B']

/** The coach's photo, or their initials (or a person icon) in a green circle. */
export function CoachAvatar({ p, size = 40 }: { p: Pick<CoachProfile, 'photo' | 'name'>; size?: number }) {
  const st = { width: size, height: size, fontSize: Math.round(size * 0.4) }
  if (p.photo) return <img className="avatar coach-av" src={p.photo} alt={p.name ?? ''} style={st} referrerPolicy="no-referrer" />
  const ini = initials(p.name)
  return <span className="avatar coach-av no-photo" style={st} aria-hidden="true">{ini || <Ic n="user" />}</span>
}

/** Edit the coach's own profile: photo, name, role, club, licence, contacts, about. */
export function ProfileForm({ onClose }: { onClose: () => void }) {
  const { t } = useT()
  const cur = useProfile()
  const year = new Date().getFullYear()
  const [f, setF] = useState<CoachProfile>(cur)
  const [since, setSince] = useState(cur.since ? String(cur.since) : '')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const file = useRef<HTMLInputElement>(null)
  const set = <K extends keyof CoachProfile>(k: K, v: CoachProfile[K]) => setF((x) => ({ ...x, [k]: v }))
  const txt = (k: 'name' | 'club' | 'city' | 'licence' | 'ages' | 'phone' | 'telegram' | 'about') => ({
    value: f[k] ?? '',
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k, e.target.value),
  })

  const pick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fl = e.target.files?.[0]
    e.target.value = ''
    if (!fl) return
    setBusy(true); setErr('')
    try { set('photo', await photoFromFile(fl, 360)) } catch { setErr(t('photoErr')) } finally { setBusy(false) }
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const y = Number(since)
    saveProfile({ ...f, since: y >= 1950 && y <= year ? y : undefined, telegram: f.telegram?.trim().replace(/^https?:\/\/t\.me\//, '@') })
    onClose()
  }

  return (
    <Modal title={t('editProfile')} onClose={onClose} sheet>
      <form className="form pf-form" onSubmit={submit}>
        <div className="full pf-photo">
          <CoachAvatar p={f} size={96} />
          <div className="pf-photo-btns">
            <button type="button" className="btn ghost small" disabled={busy} onClick={() => file.current?.click()}>{busy ? '⏳' : f.photo ? t('photoChange') : t('photoAdd')}</button>
            {f.photo && <button type="button" className="btn ghost small danger" onClick={() => set('photo', undefined)}>{t('photoRemove')}</button>}
            <small className="muted">{t('photoHint')}</small>
            {err && <small className="note err">{err}</small>}
          </div>
          <input ref={file} type="file" accept="image/*" hidden onChange={pick} />
        </div>

        <h3 className="full pf-h">{t('meSecMain')}</h3>
        <label className="full">{t('fullName')}<input id="me-name" autoComplete="name" {...txt('name')} autoFocus={!cur.name} /></label>
        <label>{t('meRole')}
          <select id="me-role" value={f.role ?? ''} onChange={(e) => set('role', (e.target.value || undefined) as CoachRole | undefined)}>
            <option value="">—</option>
            {ROLES.map((r) => <option key={r} value={r}>{t(ROLE_KEY[r])}</option>)}
          </select>
        </label>
        <label>{t('meAges')}<input {...txt('ages')} placeholder="U8–U12" /></label>

        <h3 className="full pf-h">{t('meSecWork')}</h3>
        <label>{t('meClub')}<input id="me-club" autoComplete="organization" {...txt('club')} /></label>
        <label>{t('meCity')}<input autoComplete="address-level2" {...txt('city')} /></label>
        <label>{t('meLicence')}
          <input id="me-licence" list="me-licences" {...txt('licence')} placeholder={t('meLicencePh')} />
          <datalist id="me-licences">{LICENCES.map((l) => <option key={l} value={l} />)}<option value={t('meNoLicence')} /></datalist>
        </label>
        <label>{t('meSince')}<input type="number" inputMode="numeric" min={1950} max={year} placeholder={String(year - 5)} value={since} onChange={(e) => setSince(e.target.value)} /></label>

        <h3 className="full pf-h">{t('meSecContact')}</h3>
        <label>{t('mePhone')}<input type="tel" autoComplete="tel" {...txt('phone')} placeholder="+998 90 123 45 67" /></label>
        <label>{t('meTg')}<input {...txt('telegram')} placeholder="@username" /></label>
        <label className="full">{t('meAbout')}<textarea rows={3} {...txt('about')} placeholder={t('meAboutPh')} /></label>

        <div className="row full">
          <button type="button" className="btn ghost" onClick={onClose}>{t('cancel')}</button>
          <button className="btn" disabled={busy}>{t('save')}</button>
        </div>
      </form>
    </Modal>
  )
}
