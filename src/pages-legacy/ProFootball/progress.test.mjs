// Rules of devSummary (progress.ts) and the norm text. Run: node --experimental-strip-types --test src/pages-legacy/ProFootball/progress.test.mjs
import { registerHooks } from 'node:module'
import test from 'node:test'
import assert from 'node:assert/strict'

registerHooks({ resolve: (s, c, next) => next(s.startsWith('./') && !/\.\w+$/.test(s) ? s + '.ts' : s, c) })
const { devSummary } = await import('./progress.ts')
const { areaAvg } = await import('./devtests.ts')
const { pctText } = await import('./norms.ts')

const ev = (date, marks, tests) => ({ id: 'a_' + date, pid: 'a', date, marks, tests })
const uz = (x) => x.map((n) => n.uz)

test('no result, one result, two results', () => {
  assert.equal(devSummary([]).state, 'none')
  assert.equal(devSummary([ev('2026-09-01', undefined, { h: 150 })]).state, 'none') // height alone says nothing about skill
  assert.equal(devSummary([ev('2026-09-01', { tech: 3 })]).state, 'once')
  assert.equal(devSummary([ev('2026-09-01', { tech: 3 }), ev('2026-12-01', { tech: 4 })]).state, 'up')
  assert.equal(devSummary([ev('2026-09-01', { tech: 3 }), ev('2026-12-01', { tech: 3 })]).state, 'same')
  assert.equal(devSummary([ev('2026-09-01', { tech: 3 }), ev('2026-12-01', { tech: 2 })]).state, 'down')
})
test('a shorter sprint is growth, a tiny difference is not', () => {
  assert.equal(devSummary([ev('2026-09-01', undefined, { s30: 5.2 }), ev('2026-12-01', undefined, { s30: 5 })]).state, 'up')
  assert.equal(devSummary([ev('2026-09-01', undefined, { s30: 5.2 }), ev('2026-12-01', undefined, { s30: 5.19 })]).state, 'same')
  assert.equal(devSummary([ev('2026-09-01', undefined, { pass: 0 }), ev('2026-12-01', undefined, { pass: 3 })]).state, 'up')
})
test('strong and weak sides; the weakest skill is named when skills were marked', () => {
  const s = devSummary([ev('2026-12-01', { tech: 5, tact: 3, 'phys.speed': 1, 'phys.coord': 4, psy: 4 })])
  assert.deepEqual([uz(s.strong), uz(s.weak)], [['Texnika'], ['Tezlik']])
  const even = devSummary([ev('2026-12-01', { tech: 3, tact: 3 })])
  assert.deepEqual([even.strong, even.weak], [[], []])
})
test('skill marks win over the single area mark', () => {
  assert.equal(areaAvg(ev('d', { tech: 5, 'tech.pass': 2 }), 'tech'), 2)
  assert.equal(areaAvg(ev('d', { tech: 5 }), 'tech'), 5)
  assert.equal(areaAvg(ev('d', { tact: 5 }), 'tech'), null)
})
test('the norm in plain words', () => {
  const row = [[10, 100], [50, 150], [90, 200]]
  assert.equal(pctText(row, 60.2, 'uz'), '100 tengdoshidan 60 tasidan yaxshi')
  assert.equal(pctText(row, 9, 'uz'), '100 tengdoshidan kamida 90 tasi yaxshiroq')
  assert.equal(pctText(row, 91, 'ru'), 'лучше, чем у 90 и более из 100 сверстников')
})
