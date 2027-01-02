// Only a visitor's page asks for the content early, and the answers are used once. Run: node --experimental-strip-types --test early.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const { earlyScript, takeEarly } = await import('./early.ts')

function page({ token = null, hash = '', ok = true } = {}) {
  const asked = []
  const w = {
    localStorage: { getItem: (k) => (k === 'token' ? token : null) }, location: { hash },
    fetch: async (u) => { asked.push(u); return { ok, status: 500, json: async () => ({ data: u }) } },
  }
  w.window = w
  vm.runInNewContext(earlyScript('https://api.x/v1/'), w)
  globalThis.window = w
  return asked
}

test('a visitor: all four lists are asked for, the answers are given once', async () => {
  const asked = page()
  assert.deepEqual(asked, ['https://api.x/v1/drills?all=true&withAnimation=true', 'https://api.x/v1/bilim', 'https://api.x/v1/plan-templates', 'https://api.x/v1/season-programs'])
  assert.equal((await takeEarly(false).bilim).data, 'https://api.x/v1/bilim')
  assert.equal(takeEarly(false), null)
})
test('a signed-in coach and Telegram ask nothing early', () => {
  assert.deepEqual(page({ token: 't' }), [])
  assert.deepEqual(page({ hash: '#tgWebAppData=x' }), [])
})
test('signed in meanwhile: the visitor answers are dropped for good', () => {
  page(); assert.equal(takeEarly(true), null); assert.equal(takeEarly(false), null)
})
test('a server error is a refusal, so the app asks again itself', async () => {
  page({ ok: false }); await assert.rejects(takeEarly(false).drills)
})
