// Rules of syncCore.ts, drillText.ts, attendance.ts and share.ts. Run: node --experimental-strip-types --test src/pages-legacy/ProFootball/sync.test.mjs
import { registerHooks } from 'node:module'
import test from 'node:test'
import assert from 'node:assert/strict'

registerHooks({ resolve: (s, c, next) => next(s.startsWith('./') && !/\.\w+$/.test(s) ? s + '.ts' : s, c) })
const { applyPatch, applyRows, diffState, emptyMeta, markPushed, markRefused, pendingCount, recordChanges, refusedCount, rowsToPush } = await import('./syncCore.ts')
const { editDrill, editText } = await import('./drillText.ts')
const { clearStatus, setStatus } = await import('./attendance.ts')
const { cleanSharedDrill, readShared } = await import('./share.ts')

const data = (x = {}) => ({ version: 1, updatedAt: 1, groups: [], players: [], sessions: [], customDrills: [], ...x })
const row = (kind, d, t) => ({ kind, id: d.id, data: d, deleted: false, updated_at: t })
const p = (name, id = 'p1') => ({ id, name })
/** a device holding `items` exactly as the server has them at version t */
const synced = (kind, items, t = 1000) => { const meta = emptyMeta(); const d = applyRows(data(), meta, items.map((x) => row(kind, x, t))); return { d, meta } }
const edit = (s, kind, items, now) => { const next = { ...s.d, [kind]: items }; recordChanges(s.d, next, s.meta, now); s.d = next }

test('a clock that runs ahead does not beat a newer server version', () => {
  const s = synced('players', [p('A')])
  edit(s, 'players', [p('B')], 9e12) // the phone thinks it is far in the future
  markPushed(s.meta, rowsToPush(s.d, s.meta), 2000)
  const next = applyRows(s.d, s.meta, [row('players', p('C'), 3000)])
  assert.equal(next.players[0].name, 'C')
  assert.equal(pendingCount(s.meta), 0)
})
test('a clock that runs behind does not lose the coach\'s edit', () => {
  const s = synced('players', [p('A')], 5000)
  edit(s, 'players', [p('B')], 1)
  assert.equal(applyRows(s.d, s.meta, [row('players', p('A'), 5000)]), null)
  assert.equal(rowsToPush(s.d, s.meta)[0].data.name, 'B')
  assert.equal(rowsToPush(s.d, s.meta)[0].base, 5000)
})
test('both changed: the later edit wins, by the server\'s clock', () => {
  for (const [skew, now, want] of [[0, 3000, 'server'], [0, 5000, 'mine'], [-100000, 104500, 'mine'], [-100000, 103000, 'server']]) {
    const s = synced('players', [p('A')])
    s.meta.skew = skew
    edit(s, 'players', [p('mine')], now)
    const next = applyRows(s.d, s.meta, [row('players', p('server'), 4000)]) ?? s.d
    assert.equal(next.players[0].name, want, `${skew} ${now}`)
  }
})
test('an edit made while the upload was on its way is kept', () => {
  const s = synced('players', [p('A')])
  edit(s, 'players', [p('B')], 2000)
  const sent = rowsToPush(s.d, s.meta)
  edit(s, 'players', [p('C')], 2001)
  markPushed(s.meta, sent, 2500)
  assert.equal(applyRows(s.d, s.meta, [row('players', p('B'), 2400)]), null)
  assert.equal(rowsToPush(s.d, s.meta)[0].data.name, 'C')
})
test('records of the older app version (no server versions) still sync', () => {
  const meta = { v: 1, user: '1', clock: { 'players:p1': 2000 }, dead: {}, dirty: { 'players:p1': true }, cursor: null }
  assert.equal(applyRows(data({ players: [p('mine')] }), meta, [row('players', p('server'), 1000)]), null)
  assert.equal(pendingCount(meta), 1)
})
test('one player assessed on two devices on one day: both kept', () => {
  const ev = (x) => ({ id: 'p1_d', pid: 'p1', date: 'd', ...x })
  for (const [now, s10] of [[5000, 2], [3000, 1]]) {
    const s = { d: data({ evals: [] }), meta: emptyMeta() }
    edit(s, 'evals', [ev({ tests: { s10: 2, jump: 40 } })], now)
    s.d = applyRows(s.d, s.meta, [row('evals', ev({ tests: { s10: 1 }, marks: { a: 5 }, note: 'n' }), 4000)])
    assert.deepEqual(s.d.evals[0], ev({ tests: { s10, jump: 40 }, marks: { a: 5 }, note: 'n' }))
    assert.equal(rowsToPush(s.d, s.meta)[0].base, 4000) // built on the server's version: replaces it
  }
})
test('a refused record stays on the device and is reported until it is edited', () => {
  const s = { d: data(), meta: emptyMeta() }
  edit(s, 'players', [p('bad')], 10)
  const sent = rowsToPush(s.d, s.meta)
  markRefused(s.meta, sent, [{ kind: 'players', id: 'p1' }]); markPushed(s.meta, sent, 20)
  assert.deepEqual([pendingCount(s.meta), refusedCount(s.meta)], [0, 1])
  assert.equal(rowsToPush(s.d, s.meta).length, 0)
  edit(s, 'players', [p('good')], 30)
  assert.deepEqual([pendingCount(s.meta), refusedCount(s.meta)], [1, 0])
})
test('two tabs: each takes the other\'s edits, a later edit here is not overwritten', () => {
  const a = synced('players', [p('A'), p('X', 'p2')]), b = { d: structuredClone(a.d), meta: structuredClone(a.meta) }
  const before = { d: a.d, meta: structuredClone(a.meta) }
  edit(a, 'players', [p('from A'), p('new', 'p3')], 2000) // edits p1, removes p2, adds p3
  const patch = structuredClone(diffState(before.d, before.meta, a.d, a.meta))
  assert.equal(patch.length, 3)
  edit(b, 'players', [p('later in B'), p('X', 'p2')], 3000)
  b.d = applyPatch(b.d, b.meta, patch)
  assert.deepEqual(b.d.players.map((x) => x.name), ['later in B', 'new'])
  assert.deepEqual(Object.keys(b.meta.dirty).sort(), ['players:p1', 'players:p2', 'players:p3'])
})
test('an attendance mark taken off is named for the server, and forgotten when marked again', () => {
  const s = clearStatus({ att: { a: true, b: false }, attWhy: { b: 'ill' } }, 'b')
  assert.deepEqual([s.att, s.attWhy, s.attDel], [{ a: true }, {}, ['b']])
  assert.equal('attDel' in setStatus(s, 'b', 'yes'), false)
})
test('editing a drill keeps the other language and the fields the form does not show', () => {
  const old = { name: { uz: 'Pas', ru: 'Пас' }, desc: { uz: 'd', ru: 'д' }, equip: { uz: '—', ru: '—' }, points: [{ uz: '1', ru: 'р1' }, { uz: '2', ru: 'р2' }] }
  const r = editDrill(old, { name: 'Yangi', desc: 'd', equip: 'Konus', points: ['1', '2x'] }, 'uz')
  assert.deepEqual(r, { name: { uz: 'Yangi', ru: 'Пас' }, desc: { uz: 'd', ru: 'д' }, equip: { uz: 'Konus', ru: 'Konus' }, points: [{ uz: '1', ru: 'р1' }, { uz: '2x', ru: 'р2' }] })
  assert.deepEqual(editDrill(old, { name: 'Pas', desc: 'd', equip: '—', points: ['2'] }, 'uz').points, [{ uz: '2', ru: 'р2' }])
  assert.deepEqual(editText({ uz: 'x', ru: 'x' }, 'y', 'ru'), { uz: 'y', ru: 'y' })
})
test('a broken drill link is reported, not thrown', async () => {
  assert.deepEqual(await readShared('#d=%', '/drills'), { kind: 'bad' })
  assert.deepEqual(await readShared('#s=0%%%', '/drills'), { kind: 'bad' })
  const scene = (x) => cleanSharedDrill({ id: 'a', name: { uz: 'n' }, scene: { steps: 1, field: [], players: [{ id: 'r1', p: [[1, 2]] }], ...x } }).scene
  assert.ok(scene({}))
  assert.ok(scene({ balls: [['r1', [1, 2], [1, 2, 1], 0], []] }))
  for (const x of [{ players: [{ id: 'r1', p: [] }] }, { players: [{ id: 'r1', p: [['x', 1]] }] }, { field: [null] }, { balls: [[{}]] }]) assert.equal(scene(x), undefined)
})
