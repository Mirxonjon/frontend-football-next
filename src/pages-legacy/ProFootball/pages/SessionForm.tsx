import { useState } from 'react'
import { Modal } from '../components/Modal'
import { useT } from '../hooks'
import { update, useData, usePrefs, setPrefs } from '../store'
import { iso, uid } from '../dates'
import type { Session, Template } from '../types'
import { allGroups, groupForPlan, playedGroups } from '../groups'
import { PlanPreview } from '../components/PlanPreview'

export function SessionForm({ session, defaultDate, template, goal: goal0, group: group0, notes: notes0, onClose, onBack }: { session?: Session; defaultDate?: string; template?: Template; goal?: string; group?: string; notes?: string; onClose: () => void; /** from the look at a ready plan back to the list */ onBack?: () => void }) {
  const { t, L } = useT()
  const data = useData()
  const { teamGroup } = usePrefs()
  // a ready plan shows its drills first, the date and the group come after
  const [look, setLook] = useState(!!template && template.id !== 'built')
  const [goal, setGoal] = useState(session?.goal ?? goal0 ?? (template ? L(template.title) : ''))
  const [date, setDate] = useState(session?.date ?? defaultDate ?? iso(new Date()))
  const [time, setTime] = useState(session?.time ?? '16:00')
  const [group, setGroup] = useState(session?.group ?? group0 ?? groupForPlan(template?.ages, playedGroups(data, teamGroup)) ?? data.groups[0] ?? 'U12')
  const [newGroup, setNewGroup] = useState('')
  const [notes, setNotes] = useState(session?.notes ?? notes0 ?? '')
  const [tasks, setTasks] = useState(session?.tasks ?? '')
  const [place, setPlace] = useState(session?.place ?? '')
  const [equip, setEquip] = useState(session?.equip ?? '')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const g = newGroup.trim() || group
    const id = session?.id ?? uid()
    // the note stays open when the edit is not allowed (attendance of a moved session needs Premium)
    const ok = update((d) => {
      const groups = d.groups.includes(g) ? d.groups : [...d.groups, g]
      const phases = template ? { warm: [...template.phases.warm], main: [...template.phases.main], cool: [...template.phases.cool] } : { warm: [], main: [], cool: [] }
      const base: Session = session ?? { id, date, time, group: g, goal, phases, att: {} }
      const next: Session = { ...base, date, time, group: g, goal: goal.trim(), notes: notes.trim() }
      // konspekt fields: kept only when filled, so old sessions stay as they were
      const opt = { tasks, place, equip }
      for (const k of ['tasks', 'place', 'equip'] as const) { const v = opt[k].trim(); if (v) next[k] = v; else delete next[k] }
      return { ...d, groups, sessions: session ? d.sessions.map((s) => (s.id === id ? next : s)) : [...d.sessions, next] }
    })
    if (!ok) return
    setPrefs({ selected: id, tab: 'plan' })
    onClose()
  }

  if (look && template) return <PlanPreview plan={template} onAdd={() => setLook(false)} onClose={onClose} onBack={onBack} />
  return (
    <Modal title={session ? t('edit') : template ? `${t(template.id === 'built' ? 'blTitle' : 'fromTemplate')}: ${L(template.title)}` : t('newS')} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label className="full">{t('goal')}<input id="fs-goal" value={goal} onChange={(e) => setGoal(e.target.value)} required autoFocus /></label>
        <label>{t('date')}<input id="fs-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></label>
        <label>{t('time')}<input id="fs-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
        <label>{t('group')}
          <select id="fs-group" value={group} onChange={(e) => setGroup(e.target.value)}>
            {allGroups(data.groups).map((g) => <option key={g}>{g}</option>)}
          </select>
        </label>
        <label>{t('newGroup')}<input id="fs-newgroup" value={newGroup} onChange={(e) => setNewGroup(e.target.value)} placeholder="U14" maxLength={30} /></label>
        <label className="full">{t('notes')}<textarea id="fs-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
        <h3 className="full pf-h">{t('kSec')}</h3>
        <label className="full">{t('kTasks')}<textarea id="fs-tasks" rows={3} value={tasks} onChange={(e) => setTasks(e.target.value)} placeholder={t('kTasksPh')} /></label>
        <label>{t('kPlace')}<input id="fs-place" value={place} onChange={(e) => setPlace(e.target.value)} placeholder={t('kPlacePh')} /></label>
        <label>{t('kEquip')}<input id="fs-equip" value={equip} onChange={(e) => setEquip(e.target.value)} placeholder={t('kEquipPh')} /></label>
        <div className="row full">
          <button type="button" className="btn ghost" onClick={onClose}>{t('cancel')}</button>
          <button className="btn">{t('save')}</button>
        </div>
      </form>
    </Modal>
  )
}
