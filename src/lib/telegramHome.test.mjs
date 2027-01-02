// Run: node --experimental-strip-types --test telegramHome.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const { TG_TO_MURABBIY } = await import('./telegramHome.ts')

const go = (pathname, hash, kept = null) => {
  let to = null
  vm.runInNewContext(TG_TO_MURABBIY, { location: { pathname, search: '?tg=stop', hash, replace: (u) => { to = u } }, sessionStorage: { getItem: () => kept } })
  return to
}
test('the home page inside Telegram goes on to the coach section with the signed data', () => {
  assert.equal(go('/', '#tgWebAppData=x'), '/murabbiy?tg=stop#tgWebAppData=x')
  assert.equal(go('/', '', '{"tgWebAppData":"x"}'), '/murabbiy?tg=stop')
})
test('a browser, and the other pages, stay', () => {
  assert.equal(go('/', ''), null); assert.equal(go('/', '#faq'), null); assert.equal(go('/plans', '#tgWebAppData=x'), null)
})
