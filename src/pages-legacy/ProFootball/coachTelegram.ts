/*
 * The bot's messages to the coach: are they on, and the link that turns them on (POST /me/telegram/connect gives a
 * one-time code; the coach agrees inside Telegram, see components/TelegramPage.tsx).
 */
import { useSyncExternalStore } from 'react'
import FT_API from '@/api/api'
import { tokens } from '@/api/tokens'
import { BOT } from './parents'

/** null = not known yet (signed out, offline): nothing is offered then */
let on: boolean | null = null
const subs = new Set<() => void>()
const set = (v: boolean | null) => { on = v; subs.forEach((f) => f()) }
export const useTelegramOn = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f) } }, () => on, () => on)

export async function refreshTelegram(): Promise<void> {
  if (!tokens.access) { set(null); return }
  try { set((await FT_API.get('me/telegram')).data.data.on) } catch { /* offline: keep what we had */ }
}
/** On start, and when the coach comes back from Telegram. */
export function initCoachTelegram() {
  void refreshTelegram()
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && on === false) void refreshTelegram() })
}
export const connectCode = async (): Promise<string> => (await FT_API.post('me/telegram/connect')).data.data.code
export const connectLink = (code: string) => `https://t.me/${BOT}?startapp=c_${code}`
export async function telegramOff(): Promise<void> {
  await FT_API.delete('me/telegram')
  set(false)
}
