import { update, useData, getData } from './store'
import type { CoachProfile } from './types'

const EMPTY: CoachProfile = { id: 'me' }

/** The coach's profile (an empty one until they fill it in). */
export const useProfile = (): CoachProfile => useData().profile?.[0] ?? EMPTY
export const getProfile = (): CoachProfile => getData().profile?.[0] ?? EMPTY

/** Save the profile, dropping empty fields so the record stays small. */
export function saveProfile(p: CoachProfile) {
  const next: CoachProfile = { id: 'me' }
  for (const [k, v] of Object.entries(p) as [keyof CoachProfile, unknown][]) {
    if (k === 'id' || v === undefined || v === null) continue
    if (typeof v === 'string') { if (v.trim()) (next as unknown as Record<string, unknown>)[k] = v.trim() }
    else (next as unknown as Record<string, unknown>)[k] = v
  }
  update((d) => ({ ...d, profile: [next] }))
}

/** "Aziz Karimov" → "AK" */
export const initials = (name?: string) =>
  (name ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('')

export const firstName = (name?: string) => (name ?? '').trim().split(/\s+/)[0] ?? ''
