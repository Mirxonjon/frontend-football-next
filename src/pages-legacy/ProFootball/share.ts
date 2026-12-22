import type { Category, Diagram, Drill, Text } from './types'
import type { ContentDrill } from './content'

/*
 * Drill links for an assistant coach.
 *  - a library drill:     /drills/<Coach Hub id>  (a real page with its own title and preview);
 *                          older …#d=<id> links still open
 *  - the coach's own one: …#s=<packed drill>  (the whole drill with its drawing travels in the link,
 *    deflate-compressed where the browser can, so the assistant needs no account)
 */

const b64url = (bytes: Uint8Array) => {
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
const unb64url = (s: string) => {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4))
  const out = new Uint8Array(b.length)
  for (let i = 0; i < b.length; i++) out[i] = b.charCodeAt(i)
  return out
}

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const res = new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(stream as unknown as TransformStream<Uint8Array, Uint8Array>))
  return new Uint8Array(await res.arrayBuffer())
}
const canZip = () => typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined'

/** The link to send. */
export async function drillLink(d: Drill): Promise<string> {
  const base = location.href.split('#')[0]
  const dbId = (d as ContentDrill).dbId
  if (!d.custom) return dbId ? `${location.origin}/drills/${dbId}` : `${base}#d=${encodeURIComponent(d.id)}`
  const { id, name, desc, equip, cat, dia, age, min, players, points } = d
  // Anyone may open the link: the children's names stay with the coach, the numbers go.
  const scene = d.scene && { ...d.scene, players: d.scene.players.map(({ n: _, ...p }) => p) }
  const json = new TextEncoder().encode(JSON.stringify({ id, name, desc, equip, cat, dia, age, min, players, points, scene }))
  if (canZip()) {
    try { return `${base}#s=1${b64url(await pipe(json, new CompressionStream('deflate-raw')))}` } catch { /* fall back to plain */ }
  }
  return `${base}#s=0${b64url(json)}`
}

export type Shared = { kind: 'book'; id: string } | { kind: 'db'; id: number } | { kind: 'own'; drill: Drill } | { kind: 'bad' }

const CATS: Category[] = ['tech', 'tact', 'phys', 'gk']
const DIAS: Diagram[] = ['dribble', 'pass', 'rondo', 'smallgame', 'sprint', 'warmup', 'shoot', 'gk', 'duel', 'overload']
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '')
const text = (v: unknown, max: number): Text => {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>
  const uz = str(o.uz, max)
  return { uz, ru: str(o.ru, max) || uz }
}

const pt = (v: unknown) => Array.isArray(v) && Number.isFinite(v[0]) && Number.isFinite(v[1])
const step = (v: unknown) => pt(v) || (Array.isArray(v) && v.length > 0 && v.every(pt))
const validScene = (v: unknown): v is NonNullable<Drill['scene']> => {
  const sc = v as { steps?: unknown; field?: unknown; players?: unknown; balls?: unknown } | null
  return !!sc && typeof sc === 'object' && Number.isInteger(sc.steps) && (sc.steps as number) >= 1 && (sc.steps as number) <= 60
    && Array.isArray(sc.field) && sc.field.every((it) => Array.isArray(it) && typeof it[0] === 'string') && Array.isArray(sc.players)
    && sc.players.every((p) => p && typeof p === 'object' && typeof (p as { id?: unknown }).id === 'string' && step((p as { p?: unknown[] }).p?.[0]) && (p as { p: unknown[] }).p.every(step))
    && (sc.balls === undefined || (Array.isArray(sc.balls) && sc.balls.every((t) => Array.isArray(t) && t.every((b) => b === 0 || typeof b === 'string' || pt(b)))))
}

/** A drill from a link is untrusted input: keep only well-formed fields, with safe defaults. */
export function cleanSharedDrill(raw: unknown): Drill | null {
  if (!raw || typeof raw !== 'object') return null
  const d = raw as Record<string, unknown>
  const name = text(d.name, 200)
  if (typeof d.id !== 'string' || !d.id || d.id.length > 60 || !name.uz) return null
  const min = Number(d.min)
  return {
    id: d.id,
    name,
    desc: text(d.desc, 4000),
    equip: text(d.equip, 500),
    cat: CATS.includes(d.cat as Category) ? (d.cat as Category) : 'tech',
    dia: DIAS.includes(d.dia as Diagram) ? (d.dia as Diagram) : 'pass',
    age: str(d.age, 20),
    min: Number.isFinite(min) && min > 0 ? Math.min(Math.round(min), 180) : 10,
    ...(typeof d.players === 'string' ? { players: d.players.slice(0, 40) } : {}),
    ...(Array.isArray(d.points) ? { points: d.points.slice(0, 30).map((x) => text(x, 300)).filter((x) => x.uz) } : {}),
    ...(validScene(d.scene) ? { scene: d.scene } : {}),
    custom: true,
  }
}

/** Read a drill link from the address (null when the address has none). */
export async function readShared(hash = location.hash, path = location.pathname): Promise<Shared | null> {
  const p = /^\/drills\/(\d+)\/?$/.exec(path)
  if (p) return { kind: 'db', id: Number(p[1]) }
  const m = /^#(d|s)=(.+)$/.exec(hash)
  if (!m) return null
  try {
    if (m[1] === 'd') return { kind: 'book', id: decodeURIComponent(m[2]) }
    const zipped = m[2][0] === '1'
    let bytes: Uint8Array = unb64url(m[2].slice(1))
    if (zipped) bytes = await pipe(bytes, new DecompressionStream('deflate-raw'))
    const drill = cleanSharedDrill(JSON.parse(new TextDecoder().decode(bytes)))
    return drill ? { kind: 'own', drill } : { kind: 'bad' }
  } catch {
    return { kind: 'bad' }
  }
}

/** Remove the link part from the address once it has been opened. */
export const clearShared = () => {
  try {
    if (location.hash) history.replaceState(history.state, '', location.href.split('#')[0])
  } catch { /* sandboxed */ }
}
