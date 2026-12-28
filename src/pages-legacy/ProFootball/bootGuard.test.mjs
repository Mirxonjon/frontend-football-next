// A failed start reloads once without the stored page copies, then shows a message. Run: node --experimental-strip-types --test bootGuard.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const { BOOT_GUARD } = await import('./bootGuard.ts')

function page({ online = true, retried = false } = {}) {
  const log = [], ss = new Map(retried ? [['pf-boot-retry', '1']] : []), handlers = {}
  const el = { firstChild: null, removeAttribute() {}, set innerHTML(h) { this.firstChild = h; log.push('message') }, querySelector: () => ({}) }
  const w = {
    navigator: { onLine: online }, location: { reload: () => log.push('reload') },
    sessionStorage: { getItem: (k) => ss.get(k) ?? null, setItem: (k, v) => ss.set(k, v), removeItem: (k) => ss.delete(k) },
    localStorage: { getItem: () => null }, document: { querySelector: () => el },
    caches: { keys: async () => ['pf-app-v1', 'other'], delete: async (k) => { log.push('drop ' + k) } },
    addEventListener: (n, f) => { handlers[n] = f }, setTimeout: () => 0,
  }
  w.window = w
  vm.runInNewContext(BOOT_GUARD, w)
  return { w, log, ss, handlers }
}
const tick = () => new Promise((r) => setTimeout(r, 5))

test('first failure: stored page copies are dropped and the page reloads', async () => {
  const p = page()
  p.handlers.error({ target: { tagName: 'SCRIPT', src: 'https://x/_next/static/chunks/old.js' } })
  await tick()
  assert.deepEqual(p.log, ['drop pf-app-v1', 'reload'])
})
test('second failure, or no internet: a message, no reload and the offline copy stays', async () => {
  for (const p of [page({ retried: true }), page({ online: false })]) { p.w.__pfBoot.fail(); await tick(); assert.deepEqual(p.log, ['message']) }
})
test('after a good start the retry mark is cleared and late errors do nothing', async () => {
  const p = page({ retried: true })
  p.w.__pfBoot.ok(); p.w.__pfBoot.fail(); await tick()
  assert.deepEqual(p.log, []); assert.equal(p.ss.size, 0)
})
test('an image that fails is not a failed start', async () => {
  const p = page(); p.handlers.error({ target: { tagName: 'IMG', src: 'https://x/_next/static/a.png' } }); await tick()
  assert.deepEqual(p.log, [])
})
