import type { Drill, Lang, Text } from './types'

const shown = (x: Text, lang: Lang) => x[lang] || x.uz
const both = (s: string): Text => ({ uz: s, ru: s })

/**
 * The coach edits the text in one language. An unchanged text stays as it was; a changed one replaces
 * only this language when the drill has its own text in the other one.
 */
export function editText(old: Text | undefined, s: string, lang: Lang): Text {
  if (!old || (old.uz || old.ru) === (old.ru || old.uz)) return both(s)
  return shown(old, lang) === s ? old : { ...old, [lang]: s }
}

/** The points field: one line = one point. */
export function editPoints(old: Text[], lines: string[], lang: Lang): Text[] {
  const left = [...old]
  const kept = lines.map((s) => {
    const i = left.findIndex((x) => shown(x, lang) === s)
    return i < 0 ? undefined : left.splice(i, 1)[0]
  })
  // same number of lines: a line that did not match is the old one in its place, reworded
  return lines.map((s, i) => kept[i] ?? editText(lines.length === old.length && left.includes(old[i]) ? old[i] : undefined, s, lang))
}

/** A drill after the form: everything the form does not show (players, video, source) stays. */
export function editDrill(old: Drill, f: { name: string; desc: string; equip: string; points: string[] }, lang: Lang): Pick<Drill, 'name' | 'desc' | 'equip' | 'points'> {
  return {
    name: editText(old.name, f.name, lang), desc: editText(old.desc, f.desc, lang), equip: editText(old.equip, f.equip, lang),
    points: editPoints(old.points ?? [], f.points, lang),
  }
}
