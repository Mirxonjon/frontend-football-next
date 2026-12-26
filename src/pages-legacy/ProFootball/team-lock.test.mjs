// The Premium lock of the team section. Run: node --experimental-strip-types --test src/pages-legacy/ProFootball/team-lock.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'

const { touchesTeam, trialNews } = await import('./premium/teamLock.ts')
const s = (x = {}) => ({ id: 's1', date: '2026-12-25', time: '16:00', group: 'U12', goal: 'Pas', phases: { warm: [], main: [], cool: [] }, att: {}, ...x })
const data = (x = {}) => ({ version: 1, updatedAt: 1, groups: ['U12'], players: [{ id: 'p1' }], sessions: [], customDrills: [], ...x })
const marked = s({ att: { p1: true } })

test('plans, own drills and favourites stay free', () => {
  assert.equal(touchesTeam(data(), data({ sessions: [s()], groups: ['U12', 'U14'] })), false)
  assert.equal(touchesTeam(data({ sessions: [marked] }), data({ sessions: [{ ...marked, goal: 'Zarba', phases: { warm: ['a'], main: [], cool: [] } }] })), false)
  assert.equal(touchesTeam(data({ sessions: [s()] }), data()), false)
  assert.equal(touchesTeam(data(), data({ customDrills: [{ id: 'd' }], favorites: ['x'], seasons: [{ id: 'z' }] })), false)
})
test('players, assessments, matches, fees and own tests are locked', () => {
  assert.equal(touchesTeam(data(), data({ players: [] })), true)
  for (const k of ['evals', 'matches', 'ledger', 'ownTests']) assert.equal(touchesTeam(data(), data({ [k]: [{ id: 'x' }] })), true, k)
})
test('attendance inside a session is locked, and cannot be lost by moving or deleting the session', () => {
  assert.equal(touchesTeam(data({ sessions: [s()] }), data({ sessions: [marked] })), true)
  assert.equal(touchesTeam(data({ sessions: [marked] }), data({ sessions: [s()] })), true)
  assert.equal(touchesTeam(data({ sessions: [marked] }), data()), true)
  assert.equal(touchesTeam(data({ sessions: [marked] }), data({ sessions: [{ ...marked, date: '2026-12-26' }] })), true)
  assert.equal(touchesTeam(data(), data({ sessions: [marked] })), true)
})

test('free days: offered once, warned about in the last 3 days, then over', () => {
  const now = new Date(2026, 11, 30, 21, 0)
  const a = (x) => trialNews({ signedIn: true, checked: true, premium: true, trial: true, trialUsed: true, until: new Date(2027, 0, 1, 9, 0).toISOString(), ...x }, now)
  assert.equal(a({ premium: false, trial: false, trialUsed: false, until: null }), 'offer')
  assert.equal(a({ premium: false, trial: false, until: null }), 'over')
  assert.equal(a(), 2)
  assert.equal(a({ until: new Date(2026, 11, 30, 23, 0).toISOString() }), 0)
  assert.equal(a({ until: new Date(2027, 0, 4).toISOString() }), null)
  assert.equal(a({ trial: false }), null) // a paid plan
  assert.equal(a({ until: null, trial: false }), null) // a seat in an academy
  assert.equal(a({ checked: false, premium: false }), null) // no answer yet
  assert.equal(a({ signedIn: false, premium: false }), null)
})
