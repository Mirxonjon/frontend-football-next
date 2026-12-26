// What coaches type in the search. Run: node --experimental-strip-types --test src/pages-legacy/ProFootball/search.test.mjs
import { registerHooks } from 'node:module'
import test from 'node:test'
import assert from 'node:assert/strict'

registerHooks({ resolve: (s, c, next) => next(s.startsWith('./') && !/\.\w+$/.test(s) ? s + '.ts' : s, c) })
const { drillRank } = await import('./search.ts')
const D = (uz, ru, x = {}) => ({ id: uz, cat: 'tech', dia: 'pass', age: 'U9–U12', min: 10, name: { uz, ru }, desc: { uz: '', ru: '' }, equip: { uz: '', ru: '' }, ...x })
const cat = { uz: 'Texnika', ru: 'Техника' }
const r = (q, d) => drillRank(q, d, cat)

test('Latin, Cyrillic, Russian and any apostrophe find the same drill', () => {
  const shot = D("Darvozaga zarba: to'p bilan", 'Удар по воротам с мячом')
  for (const q of ['zarba', 'ZARBA ', 'зарба', 'zarba berish', 'удар', "to'p", 'to‘p', 'toʻp', 'top', 'тўп', 'zarbalar', '']) assert.equal(r(q, shot), 0, q)
  assert.equal(r('pas', shot), null)
  assert.equal(r('химоя', D('Himoya', 'Защита')), 0)
  assert.equal(r('driblling', D('Dribling', 'Дриблинг')), 0)
})
test('1x1 in every spelling, but not 11x11 or 1x1x1', () => {
  for (const q of ['1x1', '1х1', '1×1', '1 ga 1', '1 на 1', '1:1']) {
    assert.equal(r(q, D('Yakkama-yakka 1×1', '1 на 1')), 0, q)
    assert.equal(r(q, D('11×11 oyin', '11×11')), null, q)
  }
})
test('the age, the warm-up and the description are searched too, after the name', () => {
  assert.equal(r('u10', D('Rondo', 'Рондо')), 1)
  assert.equal(r('U-14', D('Rondo', 'Рондо')), null)
  assert.equal(r('badan qizdirish', D('Quvlash', 'Салки', { dia: 'warmup' })), 1)
  assert.equal(r('burchak', D('Rondo', 'Рондо', { desc: { uz: 'Har burchakda bir oyinchi', ru: '' } })), 1)
  assert.equal(r('zarba', D('Rondo', 'Рондо')), null)
})
