/*
 * Group fees kept by hand: how much a player owes for a month and what was paid. No money moves through the site.
 * Items of AppData.ledger: a fee is valid from its month on, so changing it never changes past months.
 */
import type { LedgerItem, Player } from './types'

export type Fee = Extract<LedgerItem, { t: 'fee' }>
export type Pay = Extract<LedgerItem, { t: 'pay' }>
type Who = Pick<Player, 'id' | 'group' | 'joined'>

const latest = (l: LedgerItem[], month: string, ok: (f: Fee) => boolean) =>
  l.filter((x): x is Fee => x.t === 'fee' && x.from <= month && ok(x)).sort((a, b) => b.from.localeCompare(a.from))[0]

export const groupFee = (l: LedgerItem[], group: string, month: string) => latest(l, month, (f) => !f.player && f.group === group)?.sum
/** The player's own fee (0 = free), or undefined when the group's fee applies. */
export const ownFee = (l: LedgerItem[], pid: string, month: string) => latest(l, month, (f) => f.player === pid)?.sum

/** What the player should pay for the month; undefined = no fee is set or the player was not in the team yet. */
export function feeOf(l: LedgerItem[], p: Who, month: string): number | undefined {
  if (p.joined && month < p.joined.slice(0, 7)) return undefined
  return ownFee(l, p.id, month) ?? groupFee(l, p.group, month)
}

export const paysOf = (l: LedgerItem[], pid: string, month: string) => l.filter((x): x is Pay => x.t === 'pay' && x.player === pid && x.month === month)
export const paidOf = (l: LedgerItem[], pid: string, month: string) => paysOf(l, pid, month).reduce((a, x) => a + x.sum, 0)

export type FeeState = 'none' | 'free' | 'paid' | 'part' | 'due'
export interface FeeRow { fee: number | undefined; paid: number; left: number; state: FeeState }
export function feeRow(l: LedgerItem[], p: Who, month: string): FeeRow {
  const fee = feeOf(l, p, month), paid = paidOf(l, p.id, month), left = Math.max(0, (fee ?? 0) - paid)
  return { fee, paid, left, state: fee === undefined ? (paid ? 'paid' : 'none') : fee === 0 ? 'free' : !left ? 'paid' : paid ? 'part' : 'due' }
}

/** Put a fee in force from a month on, for a group or one player; `sum` undefined = the player follows the group again. */
export function withFee(l: LedgerItem[], id: string, who: { group: string } | { player: string }, from: string, sum?: number): LedgerItem[] {
  const same = (x: LedgerItem) => x.t === 'fee' && x.from === from && ('player' in who ? x.player === who.player : !x.player && x.group === who.group)
  return [...l.filter((x) => !same(x)), { id, t: 'fee', from, ...who, ...(sum === undefined ? {} : { sum }) }]
}

export const money = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0')
