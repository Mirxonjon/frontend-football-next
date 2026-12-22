// Rules of match.ts. Run: node --experimental-strip-types --test src/pages-legacy/ProFootball/match.test.mjs
import { registerHooks } from 'node:module'
import test from 'node:test'
import assert from 'node:assert/strict'

registerHooks({ resolve: (s, c, next) => next(s.startsWith('./') && !/\.\w+$/.test(s) ? s + '.ts' : s, c) })
const { autoLineup, clockSec, endMin, firstFormat, formatFor, minuteNow, places, playThrough, playedLittle, playerStats, resize, scoreOf, shapesOf, unfit } = await import('./match.ts')

const match = (x = {}) => ({ id: 'm', date: '2026-12-22', group: 'U12', rival: 'R', home: true, kind: 'league', size: 5, periods: 2, len: 20, formation: '2-2', lineup: ['a', 'b', 'c', 'd', 'e'], events: [], done: true, ...x })
const ev = (t, m, p, a) => ({ id: t + m + p, t, m, p, a })

test('minutes: full match, substitutions, coming back on, red card', () => {
  assert.deepEqual(playThrough(match()).mins, { a: 40, b: 40, c: 40, d: 40, e: 40 })
  const r = playThrough(match({ events: [ev('sub', 30, 'b', 'f'), ev('sub', 10, 'f', 'b'), ev('red', 25, 'c')] }))
  assert.deepEqual(r.mins, { a: 40, b: 20, c: 25, d: 40, e: 40, f: 20 })
  assert.deepEqual(r.slots, ['a', 'b', null, 'd', 'e'])
})
test('minutes: impossible substitutions are ignored, an empty place can be filled, hand corrections win', () => {
  const r = playThrough(match({ lineup: ['a', null, 'c', 'd', 'e'], events: [ev('sub', 5, 'x', 'zz'), ev('sub', 5, 'a', 'c'), ev('sub', 10, 'g')], mins: { a: 15 } }))
  assert.deepEqual(r.mins, { a: 15, c: 40, d: 40, e: 40, g: 30 })
  assert.equal(r.slots[1], 'g')
})
test('clock: runs by the wall clock, a period never gives more than its length', () => {
  const m = match({ done: undefined, clock: { p: 0, sec: 60, at: 1000 } })
  assert.equal(clockSec(m, 31_000), 90)
  assert.equal(minuteNow(m, 31_000), 2)
  assert.equal(minuteNow(m, 9e9), 20)
  assert.equal(minuteNow({ ...m, clock: { p: 1, sec: 0 } }, 0), 20) // half-time substitution
  assert.equal(endMin(match({ end: 33 })), 33)
})
test('score: events or the typed score, whichever is higher', () => {
  assert.deepEqual(scoreOf(match({ events: [ev('goal', 3, 'a', 'b'), ev('against', 4)] })), [1, 1])
  assert.deepEqual(scoreOf(match({ us: 3, events: [ev('goal', 3, 'a')] })), [3, 0])
})
test('season totals and children who played little', () => {
  const list = [match({ events: [ev('goal', 3, 'a', 'b'), ev('sub', 30, 'f', 'e')], marks: { a: 4 } }), match({ marks: { a: 5 } }), match({ done: undefined })]
  assert.deepEqual(playerStats(list, 'a'), { games: 2, min: 80, goals: 1, assists: 0, yellow: 0, red: 0, mark: 4.5 })
  assert.deepEqual([...playedLittle(list, ['a', 'b', 'f', 'z'])], ['f', 'z'])
  assert.equal(playedLittle(list.slice(0, 1), ['a', 'z']).size, 0)
})
test('formats, shapes and automatic line-up', () => {
  assert.equal(formatFor('U12').size, 9)
  assert.equal(formatFor('Pro 18+').len, 45)
  for (const n of [7, 8, 9, 10, 11]) for (const s of shapesOf(n)) {
    assert.equal(places(s).length, n, s)
    for (const [x, y] of places(s)) assert.ok(x > 4 && x < 136 && y > 4 && y < 106, s)
  }
  const p = (id, pos, pos2) => ({ id, pos, pos2, name: id, num: 1, group: 'U12' })
  assert.deepEqual(autoLineup('2-2', [p('f', 'FW'), p('m', 'MF', 'DF'), p('g', 'GK'), p('g2', 'GK'), p('d', 'DF')]), ['g', 'd', 'm', 'f', null])
})
test('the coach picks the format', () => {
  assert.equal(firstFormat('U12', [], 0).size, 9)
  assert.equal(firstFormat('U12', [], 8).size, 8)
  assert.equal(firstFormat('U12', [], 3).size, 7)
  assert.equal(firstFormat('U12', [match({ date: '2026-12-01', size: 11 }), match({ date: '2026-11-01', size: 8 }), match({ group: 'U14', date: '2026-12-20', size: 8 })], 7).size, 11)
  const up = resize(match(), 11)
  assert.equal(up.lineup.length, 11)
  assert.equal(up.lineup[0], 'a')
  assert.deepEqual(up.lineup.filter(Boolean).sort(), ['a', 'b', 'c', 'd', 'e'])
  const full = match({ size: 11, formation: '4-4-2', lineup: [...'abcdefghijk'] })
  const down = resize(full, 7)
  assert.equal(new Set(down.lineup.filter(Boolean)).size, 7)
  assert.equal(places(down.formation).length, 7)
})
test('ill at the last session before the match', () => {
  const s = (date, att, attWhy) => ({ id: date, date, time: '10:00', group: 'U12', goal: '', phases: {}, att, attWhy })
  const all = [s('2026-12-20', { a: false }, { a: 'ill' }), s('2026-12-10', { a: true, b: false }, { b: 'inj' }), s('2026-12-30', { a: true })]
  assert.equal(unfit(all, 'a', '2026-12-22'), 'ill')
  assert.equal(unfit(all, 'b', '2026-12-22'), 'inj')
  assert.equal(unfit(all, 'c', '2026-12-22'), null)
})
