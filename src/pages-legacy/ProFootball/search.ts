/*
 * Search in the drills and the ready plans, the way coaches type: Latin or Cyrillic, any apostrophe or none,
 * "1x1" or "1 ga 1", "U12", a doubled letter too many or too few. Everything is compared in one folded form.
 */
import { ageRange } from './ages'
import type { Drill, Text } from './types'

const CYR: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u',
  ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o', қ: 'k', ғ: 'g', ҳ: 'h',
}
/** One spelling for all: lower case Latin without apostrophes, h for x and k for q (phones without Uzbek letters), "1:1" for any "1 against 1". */
export const fold = (s: string) => s.toLowerCase()
  .replace(/(\d)(?:\s*[xх×*:]\s*|\s+(?:ga|га|v|vs|на|против)\s+)(?=\d)/g, '$1:')
  .replace(/[а-яёўқғҳ]/g, (c) => CYR[c] ?? c)
  .replace(/['‘’ʻʼ`´]/g, '')
  .replace(/x/g, 'h').replace(/q/g, 'k')
  .replace(/([a-z])\1+/g, '$1')
  .replace(/\bu[\s-]?(?=\d)/g, 'u')
  .replace(/[^a-z\d:]+/g, ' ').trim()

/** words that say nothing about the drill: "zarba berish", "pas mashqlari", "упражнения на пас" */
const FILLER = new Set(['berish', 'qilish', 'bilan', 'uchun', 'mashq', 'mashqi', 'mashqlar', 'mashqlari', 'на', 'для', 'с', 'упражнение', 'упражнения'].map(fold))
const words = (q: string) => {
  const all = fold(q).split(' ').filter(Boolean)
  const said = all.filter((w) => !FILLER.has(w))
  return (said.length ? said : all).map((w) => w.replace(/(.{3})(lar|lari|larni)$/, '$1'))
}

/** Name: anywhere in it. Other text: only from the start of a word, so "pas" does not find every "...pas...". */
const inText = (text: string, w: string, anywhere: boolean) => {
  if (/^\d/.test(w)) return new RegExp(`(^|[^\\d:])${w}(?![\\d:])`).test(text)
  return anywhere && w.length > 2 ? text.includes(w) : ` ${text}`.includes(` ${w}`)
}

/** 0 = every word is in the name, 1 = some are only in the other text or the age, null = not found. */
export function rank(q: string, name: string, more: string, ages: string): 0 | 1 | null {
  let r: 0 | 1 = 0
  for (const w of words(q)) {
    if (inText(name, w, true)) continue
    const u = w.match(/^u(\d{1,2})$/)
    const [from, to] = ageRange(ages)
    if (!(u && ages && +u[1] >= from && +u[1] <= to) && !inText(more, w, false)) return null
    r = 1
  }
  return r
}

export const both = (...xs: (Text | undefined)[]) => fold(xs.map((x) => (x ? `${x.uz} , ${x.ru}` : '')).join(' , '))

const folded = new WeakMap<Drill, [string, string]>()
/** Rank of a drill for the search; `cat` = the names of its category. */
export function drillRank(q: string, d: Drill, cat: Text) {
  let f = folded.get(d)
  if (!f) folded.set(d, f = [both(d.name), both(cat, d.dia === 'warmup' ? { uz: 'badan qizdirish razminka', ru: 'разминка' } : undefined, d.desc, d.equip)])
  return rank(q, f[0], f[1], d.age)
}
