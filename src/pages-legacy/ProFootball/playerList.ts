/*
 * A coach pastes the team list, one player per line ("7 Aziz Karimov", "Aziz Karimov 2014"),
 * and it becomes players. No React here, so it can be tested on its own.
 */
export interface ListRow { name: string; num: number; born?: number; dup: boolean }

/** Same player, however it is typed: case, spaces and the different apostrophes do not matter. */
const same = (s: string) => s.toLowerCase().replace(/[ʻʼ‘’`´']/g, "'").replace(/\s+/g, ' ').trim()

/** The lowest shirt number nobody has; past 99 numbers may repeat. */
export function freeNum(taken: Iterable<number>): number {
  const t = new Set(taken)
  for (let n = 1; n <= 99; n++) if (!t.has(n)) return n
  return 99
}

export function parsePlayers(text: string, group: { name: string; num: number }[], year = new Date().getFullYear()): ListRow[] {
  const known = new Set(group.map((p) => same(p.name)))
  const rows = text.split(/\r?\n/).map((raw) => {
    let s = raw.replace(/[\u200b-\u200f\u2060\ufeff]/g, '').replace(/[\s,;|]+/g, ' ').replace(/^[\s\-–—•*·]+/, '').trim()
    let num: number | undefined
    let born: number | undefined
    const head = s.match(/^[#№]?\s?(\d{1,2})(?:\s*[.):\-–—]\s*|\s+)(?=\D)/)
    if (head && Number(head[1])) { num = Number(head[1]); s = s.slice(head[0].length) }
    const y = s.match(/\s\(?((?:19|20)\d\d)\)?$/)
    if (y && Number(y[1]) >= year - 60 && Number(y[1]) <= year - 3) { born = Number(y[1]); s = s.slice(0, y.index) }
    const tail = num === undefined && s.match(/\s[#№]?(\d{1,2})$/)
    if (tail && Number(tail[1])) { num = Number(tail[1]); s = s.slice(0, tail.index) }
    return { name: s.trim().slice(0, 100), num, born }
  }).filter((r) => /\p{L}/u.test(r.name))

  const out = rows.map((r) => {
    const k = same(r.name)
    const dup = known.has(k)
    known.add(k)
    return { ...r, dup }
  })
  // written numbers first, so that a free one is never given to somebody and then found taken below
  const taken = new Set(group.map((p) => p.num))
  for (const r of out) {
    if (r.dup || r.num === undefined) continue
    if (taken.has(r.num)) r.num = undefined
    else taken.add(r.num)
  }
  return out.map((r) => {
    const num = r.num ?? freeNum(taken)
    if (!r.dup) taken.add(num)
    return { name: r.name, num, dup: r.dup, ...(r.born ? { born: r.born } : {}) }
  })
}
