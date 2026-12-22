/* Parents in Telegram: the coach's calls to the server. The server writes the texts and keeps who agreed. */
import { useCallback, useEffect, useState } from 'react'
import FT_API from '@/api/api'
import { tokens } from '@/api/tokens'
import { syncNow } from './sync'

export const BOT = 'ProFootballUzBot'
export const parentLink = (code: string) => `https://t.me/${BOT}?startapp=p_${code}`

export interface Parent { id: number; name: string | null; blocked: boolean; consentAt: string }
export interface ParentItem { player: string; state?: 'yes' | 'late' | 'no'; mins?: number; goals?: number; assists?: number; sum?: number }
export interface ParentNews {
  type: 'att' | 'match' | 'result' | 'fee'
  ref: string
  date?: string
  time?: string
  rival?: string
  place?: string
  us?: number
  them?: number
  items: ParentItem[]
}
export interface ParentDraft { player: string; parents: number; blocked: number; text: string; sentAt: string | null }

const data = <T,>(r: { data: { data: T } }) => r.data.data
export const previewNews = (n: ParentNews) => FT_API.post('me/parents/send', { ...n, dry: true }).then(data<ParentDraft[]>)
export const sendNews = (n: ParentNews) => FT_API.post('me/parents/send', n).then(data<{ sent: number; blocked: number; failed: number }>)
export const removeParent = (id: number) => FT_API.delete(`me/parents/${id}`)
/** A player added a moment ago must reach the server first. */
export const inviteParent = async (player: string) => { await syncNow(); return FT_API.post('me/parents/invite', { player }).then(data<{ code: string }>) }
export const statusOf = (e: unknown) => (e as { response?: { status?: number } })?.response?.status

/** Linked parents by player id; undefined while loading or offline. */
export function useParents() {
  const [map, setMap] = useState<Record<string, Parent[]>>()
  const load = useCallback(() => {
    if (!tokens.access) { setMap({}); return }
    FT_API.get('me/parents').then(data<{ player: string; parents: Parent[] }[]>)
      .then((l) => setMap(Object.fromEntries(l.map((x) => [x.player, x.parents])))).catch(() => { /* offline: nothing to show */ })
  }, [])
  useEffect(load, [load])
  return { map, reload: load }
}
