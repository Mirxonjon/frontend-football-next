// Rules of ledger.ts. Run: node --experimental-strip-types --test src/pages-legacy/ProFootball/ledger.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
const { feeRow, feeOf, withFee, paidOf, money } = await import('./ledger.ts')

const p = { id: 'a', group: 'U12' }
const pay = (month, sum, player = 'a') => ({ id: month + sum, t: 'pay', month, sum, player, group: 'U12' })

test('a new fee counts from its month on and leaves past months alone', () => {
  let l = withFee([], 'f1', { group: 'U12' }, '2026-09', 300000)
  l = withFee(l, 'f2', { group: 'U12' }, '2026-12', 350000)
  assert.equal(feeOf(l, p, '2026-08'), undefined)
  assert.equal(feeOf(l, p, '2026-11'), 300000)
  assert.equal(feeOf(l, p, '2027-01'), 350000)
  assert.equal(feeOf(l, { ...p, group: 'U14' }, '2027-01'), undefined)
  assert.equal(withFee(l, 'f3', { group: 'U12' }, '2026-12', 360000).length, 2)
})
test('discount, free place, back to the group fee, joined later', () => {
  let l = withFee([], 'g', { group: 'U12' }, '2026-09', 300000)
  l = withFee(l, 'o', { player: 'a' }, '2026-10', 0)
  l = withFee(l, 'b', { player: 'a' }, '2026-12')
  assert.deepEqual(['2026-09', '2026-10', '2026-11', '2026-12'].map((m) => feeOf(l, p, m)), [300000, 0, 0, 300000])
  assert.equal(feeRow(l, p, '2026-10').state, 'free')
  assert.equal(feeOf(l, { ...p, joined: '2026-12-15' }, '2026-11'), undefined)
  assert.equal(feeOf(l, { ...p, joined: '2026-12-15' }, '2026-12'), 300000)
})
test('part payments add up; overpaying leaves no negative debt', () => {
  const l = [...withFee([], 'g', { group: 'U12' }, '2026-09', 300000), pay('2026-12', 100000), pay('2026-12', 50000), pay('2026-11', 400000), pay('2026-12', 9, 'z')]
  assert.equal(paidOf(l, 'a', '2026-12'), 150000)
  assert.deepEqual(feeRow(l, p, '2026-12'), { fee: 300000, paid: 150000, left: 150000, state: 'part' })
  assert.deepEqual(feeRow(l, p, '2026-11'), { fee: 300000, paid: 400000, left: 0, state: 'paid' })
  assert.equal(feeRow(l, p, '2026-10').state, 'due')
  assert.equal(money(1300000).replace(/\u00a0/g, ' '), '1 300 000')
})
