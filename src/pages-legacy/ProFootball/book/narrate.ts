import { ballAt, isLob, isShot, posAt, steps, tracks, type BookScene, type Player, type Pt, type Team } from './scene'

/**
 * Step-by-step description of a drill, read from its scene data, written as short football
 * sentences: who passes, who receives, who dribbles or shoots, who opens up, who presses.
 * Because it is generated from the same data as the drawing and the animation, it always matches them.
 */
type Lang = 'uz' | 'ru'

const TEAM_NAME: Record<Team, [string, string]> = {
  r: ['qizil', 'красный'], b: ["ko'k", 'синий'], w: ['oq', 'белый'], y: ['sariq', 'жёлтый'],
  k: ['binafsha', 'фиолетовый'], c: ['qora', 'чёрный'], g: ['kulrang', 'серый'], o: ["to'q sariq", 'оранжевый'],
}
/** "ikki qizil o'yinchi" / "двое красных" */
const TEAM_GEN: Record<Team, string> = { r: 'красных', b: 'синих', w: 'белых', y: 'жёлтых', k: 'фиолетовых', c: 'чёрных', g: 'серых', o: 'оранжевых' }
const NUM_UZ = ['', 'bir', 'ikki', 'uch', "to'rt", 'besh', 'olti', 'yetti', 'sakkiz']
const NUM_RU = ['', 'один', 'двое', 'трое', 'четверо', 'пятеро', 'шестеро', 'семеро', 'восьмеро']

/**
 * Goalkeepers: the usual ids (gl, gr, gk, g1…), the label GK, or a purple player without a number
 * (the books draw keepers purple). Purple target players / neutrals (ids t…, n…) are not keepers.
 */
let GK = new Set<string>()
export function findGk(sc: BookScene): Set<string> {
  return new Set(sc.players.filter((p) => {
    if (['gl', 'gr', 'gk'].includes(p.id) || (p.l ?? '').toUpperCase() === 'GK') return true
    if (/^g\d$/.test(p.id) && (p.t === 'y' || p.t === 'k')) return true
    return p.t === 'k' && (!p.l || p.l === '1') && !/^[tn]\d/.test(p.id)
  }).map((p) => p.id))
}
const isGk = (p: Player) => GK.has(p.id)
const isCoach = (p: Player) => p.id === 'co' || p.id === 'coach' || p.l === 'T' || p.l === 'Т'

/** Short name of a player: "qizil 10", "ko'k A", "darvozabon", "murabbiy", "qizil o'yinchi". */
export function who(p: Player, lang: Lang): string {
  const i = lang === 'uz' ? 0 : 1
  if (isCoach(p)) return ['murabbiy', 'тренер'][i]
  if (isGk(p)) return ['darvozabon', 'вратарь'][i]
  const team = TEAM_NAME[p.t][i]
  const where = PLACE.get(p.id)
  return p.l ? `${where ? where[i] + ' ' : ''}${team} ${p.l}` : `${team} ${["o'yinchi", 'игрок'][i]}`
}

/**
 * Players who share a label in one drill (three red "CB", two blue "DM") are told apart by where they
 * stand on the screen at the start: "yuqoridagi qizil CB" / "верхний красный CB". Set by narrate().
 */
let PLACE = new Map<string, [string, string]>()
const TOP: [string, string] = ['yuqoridagi', 'верхний'], MID: [string, string] = ["o'rtadagi", 'средний'], LOW: [string, string] = ['pastdagi', 'нижний']
const LEFT: [string, string] = ['chapdagi', 'левый'], RIGHT: [string, string] = ["o'ngdagi", 'правый']
function places(sc: BookScene): Map<string, [string, string]> {
  const out = new Map<string, [string, string]>()
  const groups = new Map<string, Player[]>()
  for (const p of sc.players) if (p.l && !isCoach(p) && !isGk(p)) { const k = p.t + '|' + p.l; groups.set(k, [...(groups.get(k) ?? []), p]) }
  for (const g of groups.values()) {
    if (g.length < 2 || g.length > 3) continue
    const at = g.map((p) => ({ p, q: posAt(sc, p, 0) }))
    const ys = at.map((a) => a.q[1]).sort((a, b) => a - b)
    const byY = ys.every((y, j) => j === 0 || y - ys[j - 1] >= 6)
    const xs = at.map((a) => a.q[0]).sort((a, b) => a - b)
    const byX = xs.every((x, j) => j === 0 || x - xs[j - 1] >= 6)
    if (byY) at.sort((a, b) => a.q[1] - b.q[1]).forEach((a, j) => out.set(a.p.id, j === 0 ? TOP : j === g.length - 1 ? LOW : MID))
    else if (byX && g.length === 2) at.sort((a, b) => a.q[0] - b.q[0]).forEach((a, j) => out.set(a.p.id, j === 0 ? LEFT : RIGHT))
  }
  return out
}

/** "ikki qizil o'yinchi" / "двое красных"; one player = his name. */
function group(ps: Player[], lang: Lang): string {
  if (ps.length === 1) return who(ps[0], lang)
  const t = ps[0].t, n = ps.length
  if (lang === 'uz') return `${NUM_UZ[n] ?? n} ${TEAM_NAME[t][0]} o'yinchi`
  return `${NUM_RU[n] ?? n} ${TEAM_GEN[t]}`
}

/** "ko'k 1, ko'k 2 va ko'k 3" / "синий 1, синий 2 и синий 3" */
const names = (ps: Player[], lang: Lang) => {
  const w = ps.map((p) => who(p, lang))
  if (w.length < 2) return w.join('')
  // two coaches (or two unnumbered players of one kind) read "both coaches", not "coach and coach"
  if (ps.every(isCoach)) return lang === 'uz' ? 'ikkala murabbiy' : 'оба тренера'
  return w.slice(0, -1).join(', ') + (lang === 'uz' ? ' va ' : ' и ') + w[w.length - 1]
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const d2 = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])

type Ev = { kind: 'pass' | 'lob' | 'shot' | 'drib' | 'get' | 'space'; a: Player; b?: Player }

/** What happens in step k → k+1, as short sentences. */
export function stepLines(sc: BookScene, k: number, lang: Lang): string[] {
  GK = findGk(sc)
  const uz = lang === 'uz'
  const byId = (id: string) => sc.players.find((p) => p.id === id)
  const at = (p: Player, s: number) => posAt(sc, p, s)
  // how far the player really runs in this step: a curved run round a cone back to the start is a long run
  const dist = (p: Player) => {
    const st = steps(sc, p)[Math.min(k + 1, sc.steps - 1)]
    const pts: Pt[] = [at(p, k), ...(Array.isArray(st[0]) ? (st as Pt[]) : [st as Pt])]
    return pts.slice(1).reduce((s, q, i) => s + d2(pts[i], q), 0)
  }
  const evs: Ev[] = []
  const withBall = new Set<string>()
  const attack = new Set<Team>()
  const balls: Pt[] = []
  for (const tr of tracks(sc)) {
    const a = tr[k], b = tr[Math.min(k + 1, sc.steps - 1)]
    const pa = typeof a === 'string' ? byId(a) : undefined
    const pb = typeof b === 'string' ? byId(b) : undefined
    const bp = ballAt(sc, tr, k + 1) ?? ballAt(sc, tr, k)
    if (bp) balls.push(bp)
    for (const p of [pa, pb]) if (p && !isCoach(p) && !isGk(p)) attack.add(p.t)
    if (pa) withBall.add(pa.id)
    if (pa && pb && pa.id === pb.id) { if (dist(pa) > 3) evs.push({ kind: 'drib', a: pa }); continue }
    if (pa && pb) { evs.push({ kind: 'pass', a: pa, b: pb }); continue }
    // a ball put down at the player's own feet (left behind when the next ball comes into play) is not a pass
    if (pa && b !== 0 && typeof b !== 'string' && !isShot(b) && !isLob(b) && d2(at(pa, k), [b[0], b[1]]) < 7) continue
    if (pa && b !== 0 && typeof b !== 'string') { evs.push({ kind: isShot(b) ? 'shot' : isLob(b) ? 'lob' : 'space', a: pa }); continue }
    if (!pa && pb) evs.push({ kind: 'get', a: pb })
    // a cross or a loose ball finished first time: whoever is at the ball shoots (header or volley)
    if (!pa && a && typeof a !== 'string' && b !== 0 && typeof b !== 'string' && isShot(b) && d2([a[0], a[1]], [b[0], b[1]]) > 1) {
      const near = sc.players.filter((p) => !isCoach(p) && !isGk(p)).map((p) => [p, Math.min(d2(at(p, k), [a[0], a[1]]), d2(at(p, k + 1), [a[0], a[1]]))] as const).sort((x, y) => x[1] - y[1])[0]
      if (near && near[1] < 10) evs.push({ kind: 'shot', a: near[0] })
    }
  }
  const recv = new Set(evs.filter((e) => e.b || e.kind === 'get').map((e) => (e.b ?? e.a).id))
  const runs = (p: Player) => dist(p) > 6
  const out: string[] = []

  // ---- passes ----
  const passes = evs.filter((e) => e.kind === 'pass')
  const pg = new Map<string, Ev[]>()
  for (const e of passes) { const key = e.a.t + e.b!.t; pg.set(key, [...(pg.get(key) ?? []), e]) }
  for (const [, es] of pg) {
    // many passes at once (several pairs or groups): one short line that still says who plays to whom
    if (es.length > 3 && es.every((e) => e.a.l && e.b!.l)) {
      const ta = es[0].a.t, tb = es[0].b!.t
      const list = es.map((e) => `${e.a.l} → ${e.b!.l}`).join(', ')
      out.push(uz ? `${cap(TEAM_NAME[ta][0])}lar${ta === tb ? '' : ` ${TEAM_NAME[tb][0]}larga`} pas beradi: ${list}` : `${cap(TEAM_GEN[ta].replace(/х$/, 'е'))} ${ta === tb ? 'передают' : `отдают ${TEAM_GEN[tb].replace(/х$/, 'м')}`}: ${list}`)
      continue
    }
    if (es.length <= 3 || es.every((e) => e.a.l && e.b!.l)) {
      for (const e of es) {
        const a = who(e.a, lang), b = who(e.b!, lang)
        const onRun = runs(e.b!)
        const from = isCoach(e.a) || isGk(e.a)
        const mate = e.a.t === e.b!.t && !e.a.l && !e.b!.l && !from && !isGk(e.b!)
        // the ball goes to an opponent standing right next to the player: a tackle, not a pass
        const won = !from && e.a.t !== e.b!.t && !isGk(e.b!) && d2(at(e.a, k + 1), at(e.b!, k + 1)) < 12
        if (won) { out.push(uz ? `${b} to'pni olib qo'yadi, ${a} to'pni boy beradi` : `${b} отбирает мяч, ${a} теряет его`); continue }
        if (uz) {
          if (from) out.push(`${a} to'pni o'yinga kiritadi, to'pni ${b} ${onRun ? 'harakatda ' : ''}qabul qiladi`)
          else if (mate) out.push(`${a} sherigiga pas beradi${onRun ? ', sherigi to\'pni harakatda qabul qiladi' : ''}`)
          else out.push(`${a} pas beradi, to'pni ${b} ${onRun ? 'harakatda ' : ''}qabul qiladi`)
        } else {
          if (from) out.push(`${a} вводит мяч в игру, мяч ${onRun ? 'на ходу ' : ''}принимает ${b}`)
          else if (mate) out.push(`${a} отдаёт пас партнёру${onRun ? ', партнёр принимает мяч на ходу' : ''}`)
          else out.push(`${a} отдаёт пас, мяч ${onRun ? 'на ходу ' : ''}принимает ${b}`)
        }
      }
    } else {
      const ta = es[0].a.t, tb = es[0].b!.t, n = es.length
      if (ta === tb) out.push(uz ? `${cap(TEAM_NAME[ta][0])}lar bir-biriga pas beradi (${n} ta pas)` : `${cap(TEAM_GEN[ta].replace(/х$/, 'е'))} передают мяч друг другу (передач: ${n})`)
      else out.push(uz ? `${cap(TEAM_NAME[ta][0])}lar ${TEAM_NAME[tb][0]}larga pas beradi (${n} ta pas)` : `${cap(TEAM_GEN[ta].replace(/х$/, 'е'))} отдают пас ${TEAM_GEN[tb].replace(/х$/, 'м')} (передач: ${n})`)
    }
  }

  // ---- other actions with the ball, grouped by colour when several players do the same ----
  const verb: Record<Exclude<Ev['kind'], 'pass'>, [string, string, string, string]> = {
    // [uz one, uz many, ru one, ru many]
    lob: ["to'pni havodan oshirib uzatadi", "to'pni havodan oshirib uzatadi", 'делает передачу верхом', 'делают передачу верхом'],
    space: ["to'pni bo'sh joyga uzatadi", "to'pni bo'sh joyga uzatadi", 'отдаёт мяч в свободную зону', 'отдают мяч в свободную зону'],
    drib: ["to'pni olib boradi", "o'z to'pini olib boradi", 'ведёт мяч', 'ведут свои мячи'],
    shot: ['darvozaga zarba beradi', 'darvozaga zarba beradi', 'бьёт по воротам', 'бьют по воротам'],
    get: ["to'pni oladi", "to'pni oladi", 'получает мяч', 'получают мяч'],
  }
  for (const kind of ['lob', 'space', 'drib', 'shot', 'get'] as const) {
    const es = evs.filter((e) => e.kind === kind)
    const bt = new Map<Team, Player[]>()
    for (const e of es) bt.set(e.a.t, [...(bt.get(e.a.t) ?? []), e.a])
    for (const [, ps] of bt) {
      const named = ps.length === 1 || (ps.length <= 4 && ps.every((p) => p.l))
      const many = !named || ps.length > 1
      const subj = named ? names(ps, lang) : group(ps, lang)
      const v = verb[kind][(uz ? 0 : 2) + (many ? 1 : 0)]
      if (kind === 'get' && ps.length === 1 && isCoach(ps[0])) out.push(uz ? "To'p murabbiyga qaytadi" : 'Мяч возвращается к тренеру')
      else out.push(`${subj} ${v}`)
    }
  }

  // ---- movement without the ball (receivers are already described) ----
  // quiet players (queues, followers) only lose their arrows in the drawing: a long run of theirs is still told
  const movers = sc.players.filter((p) => !withBall.has(p.id) && !recv.has(p.id) && !isCoach(p) && (p.quiet ? dist(p) > 12 : runs(p)))
  const nearBall = (p: Player) => balls.length ? Math.min(...balls.map((b) => d2(at(p, k + 1), b))) < Math.min(...balls.map((b) => d2(at(p, k), b))) - 3 : false
  type Mv = 'open' | 'press' | 'run' | 'back' | 'chase'
  const kindOf = (p: Player): Mv => {
    if (p.quiet) return 'back'
    if (!balls.length) return 'run'
    if (!attack.size) return nearBall(p) ? 'chase' : 'back'
    if (attack.has(p.t)) return 'open'
    if (isGk(p)) return 'back'
    return nearBall(p) ? 'press' : 'back'
  }
  const MV: Record<Mv, [string, string, string, string]> = {
    open: ["bo'sh joyga ochiladi", "bo'sh joyga ochiladi", 'открывается под передачу', 'открываются под передачу'],
    press: ["to'p egasiga yaqinlashib bosim beradi", "to'p egasiga yaqinlashib bosim beradi", 'выходит на игрока с мячом', 'выходят на игрока с мячом'],
    back: ["o'z o'rnini egallaydi", "o'z o'rinlarini egallaydi", 'занимает позицию', 'занимают позиции'],
    run: ['yuguradi', 'yuguradi', 'бежит', 'бегут'],
    chase: ["to'p tomon yuguradi", "to'p tomon yuguradi", 'бежит к мячу', 'бегут к мячу'],
  }
  // one sentence per colour and kind of move: "Qizil 2 va qizil 3 ochiladi", not a line for every player
  const buckets = new Map<string, Player[]>()
  for (const p of movers) { const key = kindOf(p) + '|' + p.t + (isGk(p) ? 'gk' : ''); buckets.set(key, [...(buckets.get(key) ?? []), p]) }
  const moves: [Mv, string][] = []
  for (const [key, ps] of buckets) {
    const kind = key.split('|')[0] as Mv
    const many = ps.length > 1
    const subj = ps.length === 1 ? who(ps[0], lang) : ps.length <= 3 && ps.every((p) => p.l) ? names(ps, lang) : group(ps, lang)
    moves.push([kind, `${subj} ${MV[kind][(uz ? 0 : 2) + (many ? 1 : 0)]}`])
  }
  // a short, orderly caption (as in the pro drills): the ball's action first, then the one off-ball move that matters most.
  // Players who only take up their places are mentioned only when nothing else happens in the step.
  const rank: Record<Mv, number> = { press: 0, open: 1, chase: 2, run: 3, back: 4 }
  const sorted = [...moves].sort((a, b) => rank[a[0]] - rank[b[0]])
  const real = sorted.filter(([k]) => k !== 'back')
  if (out.length) { if (real.length) out.push(real[0][1]) }
  else if (real.length) {
    out.push(...real.slice(0, 3).map(([, l]) => l))
    // a game without a ball (train, tag…): the others move too, say so
    if (sorted.length > real.length) out.push(uz ? 'qolganlar ham birga harakatlanadi' : 'остальные двигаются вместе с ним')
  }
  else if (sorted.length === 1) out.push(sorted[0][1])
  else if (sorted.length > 1) out.push(uz ? "o'yinchilar o'z o'rinlarini egallaydi" : 'игроки занимают позиции')
  // the coach changes place (e.g. moves to a new spot the players must find)
  const coaches = sc.players.filter((p) => isCoach(p) && runs(p) && !withBall.has(p.id))
  if (coaches.length) out.push(uz ? (coaches.length > 1 ? "murabbiylar maydonda yangi joyga o'tadi" : "murabbiy maydonda yangi joyga o'tadi") : (coaches.length > 1 ? 'тренеры переходят на новое место' : 'тренер переходит на новое место'))
  return out.map((s) => cap(s) + '.')
}

/** All steps of a drill (step 1 = first movement). */
export function narrate(sc: BookScene, lang: Lang): string[][] {
  PLACE = places(sc)
  try { return narrateIn(sc, lang) } finally { PLACE = new Map() }
}
function narrateIn(sc: BookScene, lang: Lang): string[][] {
  const steps = Array.from({ length: sc.steps - 1 }, (_, k) => stepLines(sc, k, lang))
  // the same action again in the next step reads as "keeps doing it", not a word-for-word repeat
  const said = steps.map((lines, k) => k === 0 ? lines : lines.map((l) => steps[k - 1].includes(l) ? keepOn(l, lang) : l))
  const i = lang === 'uz' ? 0 : 1
  return said.map((lines, k) => {
    const note = sc.notes?.[k]?.[i]
    if (note) return sc.noteOnly?.includes(k) ? [cap(note.replace(/\.?$/, '.'))] : [cap(note.replace(/\.?$/, '.')), ...lines]
    // a step where nobody moves: say so, the coach should not wonder whether the animation froze
    return lines.length ? lines : [["O'yinchilar keyingi harakatga tayyorlanadi.", 'Игроки готовятся к следующему действию.'][i]]
  })
}

const KEEP: Record<Lang, [RegExp, string][]> = {
  uz: [
    [/olib boradi\.$/, 'olib borishda davom etadi.'],
    [/to'p egasiga yaqinlashib bosim beradi\.$/, 'bosimni davom ettiradi.'],
    [/bo'sh joyga ochiladi\.$/, "ochilishda davom etadi."],
    [/yuguradi\.$/, 'yugurishda davom etadi.'],
  ],
  ru: [
    [/ведёт мяч\.$/, 'продолжает вести мяч.'], [/ведут мяч\.$/, 'продолжают вести мяч.'], [/ведут свои мячи\.$/, 'продолжают вести свои мячи.'],
    [/выходит на игрока с мячом\.$/, 'продолжает давить на игрока с мячом.'], [/выходят на игрока с мячом\.$/, 'продолжают давить на игрока с мячом.'],
    [/открывается под передачу\.$/, 'продолжает открываться.'], [/открываются под передачу\.$/, 'продолжают открываться.'],
    [/бежит\.$/, 'продолжает бег.'], [/бегут\.$/, 'продолжают бег.'],
  ],
}
function keepOn(line: string, lang: Lang): string {
  for (const [re, to] of KEEP[lang]) if (re.test(line)) return line.replace(re, to)
  return line
}
