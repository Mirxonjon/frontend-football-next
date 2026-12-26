// Pasted team lists. Run: node --experimental-strip-types --test src/pages-legacy/ProFootball/player-list.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'

const { parsePlayers, freeNum } = await import('./playerList.ts')
const short = (t, g = []) => parsePlayers(t, g, 2026).map((r) => `${r.num} ${r.name}${r.born ? ' ' + r.born : ''}${r.dup ? ' DUP' : ''}`)

test('numbers and birth years are read, empty lines and bullets are not players', () => {
  assert.deepEqual(short('7 Aziz Karimov\n\n• Bobur Aliyev\r\n10. Jasur O‘ktamov 2014\n№9 Ali\nSardor Mirzo 11\n---\n12'),
    ['7 Aziz Karimov', '1 Bobur Aliyev', '10 Jasur O‘ktamov 2014', '9 Ali', '11 Sardor Mirzo'])
})
test('a taken number is replaced with a free one, also when it is written further down', () => {
  assert.deepEqual(short('Ali\nVali\n1 Gani\n5 Soli', [{ name: 'Eski', num: 5 }]), ['2 Ali', '3 Vali', '1 Gani', '4 Soli'])
})
test('the same name in the group or in the list is marked', () => {
  assert.deepEqual(short("G'ani  Aliyev\nAli\nALI", [{ name: 'Gʻani aliyev', num: 1 }]).map((x) => x.endsWith('DUP')), [true, false, true])
})
test('a phone number does not become a shirt number', () => {
  assert.deepEqual(short('Ali 998901234567'), ['1 Ali 998901234567'])
})
test('free number', () => { assert.equal(freeNum([1, 2, 4]), 3) })
