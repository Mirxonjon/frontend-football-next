// A ball put in a goal is a shot. Run: node --experimental-strip-types --test src/pages-legacy/ProFootball/board.test.mjs
import { registerHooks } from 'node:module'
import test from 'node:test'
import assert from 'node:assert/strict'

registerHooks({ resolve: (s, c, next) => next(s.startsWith('./') && !/\.\w+$/.test(s) ? s + '.ts' : s, c) })
const { inGoal } = await import('./book/scene.ts')
const { stepLines } = await import('./book/narrate.ts')

const sc = (balls, steps = 2) => ({ steps, field: [['pitch', 'full'], ['goal', 196, 55, 'l', 12], ['mini', 60, 4, 'd']], fs: [1, 0.75, 1], players: [{ id: 'b1', t: 'b', l: '9', p: [[192, 50]] }], balls: [balls] })

test('the goal is its mouth and net, not the space beside it', () => {
  assert.ok(inGoal(sc([]), [197, 55]) && inGoal(sc([]), [195, 59]))
  assert.ok(!inGoal(sc([]), [196, 65]) && !inGoal(sc([]), [185, 55]))
  assert.ok(inGoal(sc([]), [57, 5]) && !inGoal(sc([]), [70, 4])) // a goal lying along the touchline
})
test('the shot is told once, not again in the next step', () => {
  const s = sc(['b1', [196, 55, 1], [196, 55, 1]], 3)
  assert.match(stepLines(s, 0, 'uz').join(), /zarba beradi/)
  assert.doesNotMatch(stepLines(s, 1, 'uz').join(), /zarba/)
})

const { route, steps, marks, played } = await import('./book/scene.ts')
const run = [[100, 96], [138, 90], [140, 93]]
test('a player who ran a bent path stands still in the steps after it', () => {
  // the short form, and the copies the board used to save
  for (const p of [[[60, 95], run], [[60, 95], run, run, run]]) {
    const s = { steps: 4, field: [], players: [{ id: 'b6', t: 'b', l: '6', p }], balls: [] }
    assert.deepEqual(route(s, s.players[0], 0), [[60, 95], ...run])
    assert.deepEqual(route(s, s.players[0], 1), [[140, 93], [140, 93]])
    assert.equal(marks(s, 1, 3).length, 0)
    assert.equal(stepLines(s, 2, 'uz').join(''), '')
    assert.equal(played(s).steps, 2) // the empty steps at the end are not played
    assert.equal(steps(s, s.players[0]).length, 4)
  }
  // a step in the middle where nothing moves stays
  const mid = { steps: 4, field: [], players: [{ id: 'b6', t: 'b', p: [[60, 95], run, [140, 93], [150, 60]] }], balls: [] }
  assert.equal(played(mid).steps, 4)
})
