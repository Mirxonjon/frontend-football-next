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

const { TEST, diffText, groupAge, isDue, lastHeld, testsFor } = await import('./devtests.ts')
test('the change between two tests is said in plain words', () => {
  const d = (id, a, b) => { const r = diffText(TEST[id], a, b); return [r.text.uz, r.text.ru, r.tr] }
  assert.deepEqual(d('s10', 2.1, 1.98), ['0.12 s tezroq', 'на 0.12 с быстрее', 1])
  assert.deepEqual(d('jump', 184, 180), ['4 sm yaqinroq', 'на 4 см ближе', -1])
  assert.deepEqual(d('pass', 5, 8), ["3 ta ko'proq", 'на 3 больше', 1])
  assert.deepEqual(d('cooper', 2400, 2500), ["100 m ko'proq", 'на 100 м больше', 1])
  assert.deepEqual(d('h', 150, 152), ['+2.0 sm', '+2.0 см', 0]) // growth is neither good nor bad
  assert.deepEqual(d('s10', 2.1, 2.1)[2], 0)
})
test('the group name sets the stage; tests are due after 3 months', () => {
  assert.deepEqual([groupAge('U12'), groupAge('Pro'), groupAge('Lochinlar')], [12, 18, null])
  assert.ok(!testsFor(groupAge('U10')).some((x) => x.id === 'cooper'))
  const lists = [[ev('2026-06-01', undefined, { s10: 2 })], [ev('2026-09-01', undefined, { s10: 2.1 })]]
  assert.equal(lastHeld(lists, 's10'), '2026-09-01')
  assert.deepEqual([isDue('2026-09-01', '2026-11-29'), isDue('2026-09-01', '2026-11-30'), isDue('', '2026-11-30')], [false, true, false])
})

test("the coach's own tests", async () => {
  const { allTests, testsFor, diffText, sameName } = await import('./devtests.ts')
  const own = [{ id: 'o1', name: '20 m', area: 'tech', unit: 's', better: 'low' }, { id: 'o2', name: 'Balandlik', area: 'phys', unit: 'sm', better: 'high', hidden: true }]
  assert.equal(allTests(undefined).length, 11)
  assert.deepEqual(testsFor(5, own).filter((x) => x.own).map((x) => x.id), ['o1']) // every age, the hidden one is not offered
  assert.ok(!testsFor(12).some((x) => x.id === 'juggle' || x.id === 'shuttle')) // taken off the ready tests
  const [a, b] = allTests(own).slice(-2) // but its results are still shown
  assert.deepEqual(diffText(a, 4.2, 4), { text: { uz: '0.20 s tezroq', ru: 'на 0.20 с быстрее' }, tr: 1 })
  assert.equal(diffText(b, 30, 34).text.uz, "4 sm ko'proq")
  assert.equal(devSummary([ev('2026-09-01', undefined, { o1: 5 }), ev('2026-12-01', undefined, { o1: 4 })], allTests(own)).state, 'up')
  assert.ok(sameName(' 20 M', '20 m'))
})
