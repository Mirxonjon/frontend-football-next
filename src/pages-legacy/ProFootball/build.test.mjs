// Rules of build.ts. Run: node --experimental-strip-types --test src/pages-legacy/ProFootball/build.test.mjs
import { registerHooks } from 'node:module'
import test from 'node:test'
import assert from 'node:assert/strict'

registerHooks({ resolve: (s, c, next) => next(s.startsWith('./') && !/\.\w+$/.test(s) ? s + '.ts' : s, c) })
const { buildSession, candidates, gearOf, playersOf, playersText, swapDrill } = await import('./build.ts')

const D = (id, dia, min, x = {}) => ({ id, cat: 'tech', dia, age: 'U9–U12', min, name: { uz: id, ru: id }, desc: { uz: '', ru: '' }, equip: { uz: "to'plar", ru: '' }, players: '8–12', ...x })
const drills = [
  D('w1', 'warmup', 10), D('w2', 'rondo', 12, { cat: 'tact' }), D('p1', 'pass', 12), D('p2', 'pass', 15), D('p3', 'overload', 15, { cat: 'tact' }), D('g1', 'smallgame', 12, { cat: 'tact' }), D('g2', 'smallgame', 15, { cat: 'tact' }),
  D('old', 'pass', 12, { age: 'U15+' }), D('many', 'pass', 12, { players: '16' }), D('hoops', 'pass', 12, { equip: { uz: "halqalar, to'plar", ru: '' } }), D('keeper', 'gk', 12, { cat: 'gk' }),
]
const skills = { w2: ['pass'], p1: ['pass'], p2: ['pass'], p3: ['pass', 'team'], g1: ['pass'], old: ['pass'], many: ['pass'], hoops: ['pass'], keeper: ['pass'] }
const lib = { drills, skills: (id) => skills[id], rnd: () => 0 }
const ask = { age: 12, goal: 'pass', time: 60, kids: 12, gear: ['cones', 'bibs', 'goals'] }

test('only drills that fit the age, the players and the equipment', () => {
  const all = ['warm', 'main', 'cool'].flatMap((p) => candidates(ask, p, lib).map((d) => d.id))
  for (const bad of ['old', 'many', 'hoops', 'keeper']) assert.ok(!all.includes(bad), bad)
  assert.ok(candidates({ ...ask, gear: [...ask.gear, 'other'] }, 'main', lib).some((d) => d.id === 'hoops'))
})
test('a session has three parts, no drill twice, fits the time and goes from skill to game', () => {
  for (const time of [45, 60, 90]) {
    const s = buildSession({ ...ask, time }, lib)
    const all = [...s.warm, ...s.main, ...s.cool]
    assert.ok(s.warm.length && s.main.length && s.cool.length)
    assert.equal(new Set(all.map((d) => d.id)).size, all.length)
    assert.ok(all.reduce((a, d) => a + d.min, 0) <= time + 4)
    const order = s.main.map((d) => (d.dia === 'smallgame' ? 2 : d.cat === 'tact' ? 1 : 0))
    assert.deepEqual(order, [...order].sort())
  }
})
test('swap gives a drill that is not in the session or seen; recent drills come last; nothing fits = empty', () => {
  const s = buildSession(ask, lib)
  const n = swapDrill(ask, s, 'warm', 0, new Set(), lib)
  assert.ok(n && ![...s.warm, ...s.main, ...s.cool].includes(n))
  assert.equal(swapDrill(ask, s, 'warm', 0, new Set(drills.map((d) => d.id)), lib), null)
  assert.notEqual(candidates(ask, 'main', { ...lib, recent: new Set(['p1']) })[0].id, 'p1')
  assert.deepEqual(buildSession({ ...ask, age: 6 }, lib), { warm: [], main: [], cool: [] })
})
test('reads players and equipment as the books write them', () => {
  assert.deepEqual([playersOf('8–12'), playersOf('2+'), playersOf('10 + 2 darv.'), playersOf('6 + darv.'), playersOf('14–16 + darv.'), playersOf('12 + 2 DB'), playersOf()], [[8, 12], [2, 99], [12, 12], [7, 7], [15, 17], [14, 14], [1, 99]])
  assert.deepEqual(gearOf({ equip: { uz: '4 konus, nimchalar, 2 ta kichik darvoza' } }), ['cones', 'bibs', 'goals'])
  assert.deepEqual(gearOf({ equip: { uz: "to'plar, darvozabon" } }), [])
})
test('the keeper is written in the reader\'s language', () => {
  assert.deepEqual([playersText('10 + 2 DB', 'ru'), playersText('6 + darv.', 'ru'), playersText('12 + DB', 'uz'), playersText('8–12', 'ru')], ['10 + 2 вр.', '6 + вр.', '12 + darv.', '8–12'])
})
