/*
 * App content (drills, Bilim cards, ready plans, season programmes, age stages, principles, books)
 * from the Coach Hub API. The server decides what is locked: a locked drill arrives as its catalog
 * card only (no drawing, points or full text), so the paid part never reaches the browser.
 *
 * The last answer is cached on the device (kv.ts), so the app opens instantly and works offline
 * with what the coach already had; it is refreshed on start, sign-in and coming back to the app.
 * The administrator edits all of it in the Coach Hub admin panel.
 */
import { useSyncExternalStore } from 'react'
import FT_API from "@/api/api"
import { tokens } from '@/api/tokens'
import { CONTENT_URLS, takeEarly } from './early'
import { kvGet, kvSet } from './kv'
import type { Drill, KnowledgeCard, Template } from './types'
import type { BookScene } from './book/scene'
import type { Benefit } from './skills'
import type { SeasonProgram } from './season'
import type { DevPrinciple, DevStage, DevText } from './development'
import { TEMPLATE_AGES } from './templates'
import { getAccess, refreshAccess, setLocks, subscribeAccess } from './premium/access'
import { sceneFromLegacy } from './legacyScene'

/** an animation drawn in the admin's older editor: converted when read (stored data unchanged) */
const legacy = (anim: unknown) => { const scene = sceneFromLegacy(anim as never); return scene ? { scene } : {} }

type Text = { uz: string; ru: string }
/** A drill as the app uses it, plus the Coach Hub id (for /drills/[id] links). */
export type ContentDrill = Drill & { dbId?: number }

export interface Content {
  drills: ContentDrill[]
  cards: KnowledgeCard[]
  plans: Template[]
  planAges: string[]
  seasons: SeasonProgram[]
  stages: DevStage[]
  principles: DevPrinciple[]
  sources: Record<string, { title: string; author: string }>
  scene: (id: string) => BookScene | undefined
  benefit: (id: string) => Benefit | undefined
  /** the drill is closed for this coach (paid) */
  locked: (id: string) => boolean
  /** first answer from the server arrived (or a cached one exists) */
  ready: boolean
  /** the first answer could not be fetched (offline, server down) and nothing is cached */
  failed: boolean
}

interface Raw {
  v: 2
  drills: (ContentDrill & { scene?: BookScene; benefit?: Benefit; locked: boolean })[]
  cards: KnowledgeCard[]
  plans: (Template & { locked: boolean })[]
  seasons: (SeasonProgram & { locked: boolean })[]
  stages: DevStage[]
  principles: DevPrinciple[]
  sources: Record<string, { title: string; author: string }>
}

const CACHE_KEY = 'pf-content-v1'
const empty: Raw = { v: 2, drills: [], cards: [], plans: [], seasons: [], stages: [], principles: [], sources: {} }

/* ---------- API → PF shapes ---------- */
const text = (uz?: string | null, ru?: string | null): Text => ({ uz: uz ?? '', ru: ru ?? uz ?? '' })
const tuple = (t: Text | DevText | undefined): DevText => (Array.isArray(t) ? t : [t?.uz ?? '', t?.ru ?? t?.uz ?? ''])
const tuples = (a: unknown): DevText[] => (Array.isArray(a) ? a.map((x) => tuple(x as Text)) : [])

function drillOf(d: any): Raw['drills'][number] {
  const anim = d.animation
  return {
    id: d.sourceId ?? `ch-${d.id}`,
    dbId: d.id,
    cat: d.category ?? 'tech',
    dia: d.diagram ?? anim?.dia ?? 'pass',
    age: d.ageLabel ?? '',
    min: d.durationMin ?? 10,
    name: text(d.titleUz, d.titleRu),
    desc: text(d.descriptionUz, d.descriptionRu),
    equip: text(d.equipmentUz, d.equipmentRu),
    ...(d.players ? { players: d.players } : {}),
    ...(Array.isArray(d.points) && d.points.length ? { points: d.points } : {}),
    ...(d.bookKey ?? anim?.source ? { source: d.bookKey ?? anim.source } : {}),
    ...(d.videoUrl && d.mediaType !== 'ANIMATION' ? { video: d.videoUrl } : {}),
    ...(anim?.format === 'pf' ? (anim.scene ? { scene: anim.scene } : {}) : d.mediaType === 'VIDEO' ? {} : legacy(anim)),
    ...(Array.isArray(d.benefit) ? { benefit: d.benefit } : {}),
    locked: !!d.isLocked,
  }
}
const keyOf = (r: any, p: string) => r.key ?? `${p}${r.id}`
function stageOf(r: any): DevStage {
  const d = r.data ?? {}
  const focus = d.focus ?? {}
  return {
    id: keyOf(r, 'st'), ages: r.ages, title: [r.titleUz, r.titleRu], goal: [r.goalUz, r.goalRu],
    profile: tuples(d.profile),
    focus: { technical: tuples(focus.technical), tactical: tuples(focus.tactical), physical: tuples(focus.physical), mental: tuples(focus.mental) },
    formats: tuples(d.formats), session: tuple(d.session), coachDo: tuples(d.coachDo), coachAvoid: tuples(d.coachAvoid),
    heading: tuple(d.heading), sources: Array.isArray(d.sources) ? d.sources : [],
  }
}
const unwrap = <T,>(res: { data: { data: T } }) => res.data.data

/** An item the admin panel saved incomplete is left out instead of breaking the page. */
const each = <T,>(a: unknown, fn: (x: any) => T | null): T[] => (Array.isArray(a) ? a : []).flatMap((x) => {
  try { const r = fn(x); return r === null ? [] : [r] } catch (e) { console.warn('Skipped a broken item', x?.id, e); return [] }
})
const arr = <T,>(v: T[] | undefined): T[] => (Array.isArray(v) ? v : [])
const named = (x: any) => !!x && typeof x.id === 'string' && !!x.title
const planOf = (p: any) => (named(p.data)
  ? { ...p.data, phases: { warm: arr(p.data.phases?.warm), main: arr(p.data.phases?.main), cool: arr(p.data.phases?.cool) }, locked: p.isLocked } : null)
const seasonOf = (p: any) => (named(p.data)
  ? { ...p.data, units: arr<any>(p.data.units).filter((u) => u?.title).map((u) => (Number.isFinite(u.weeks) ? u : { ...u, weeks: 0 })), rules: arr(p.data.rules), locked: p.isLocked } : null)

async function fetchAll(): Promise<Raw> {
  const early = takeEarly(!!tokens.access)
  const ask = (k: keyof typeof CONTENT_URLS): Promise<any> => {
    const now = () => FT_API.get(CONTENT_URLS[k]).then(unwrap<any>)
    return early ? early[k].then((r) => (r as { data: any }).data, now) : now()
  }
  const [drills, bilim, plans, seasons] = await Promise.all([ask('drills'), ask('bilim'), ask('plans'), ask('seasons')])
  return {
    v: 2,
    drills: each(drills, drillOf),
    cards: each(bilim.tips, (r) => ({
      id: keyOf(r, 'c'), topic: r.category, title: text(r.titleUz, r.titleRu), idea: text(r.bodyUz, r.bodyRu),
      tips: Array.isArray(r.cues) ? r.cues : [], source: r.sourceKey ?? '',
    })),
    stages: each(bilim.stages, stageOf),
    principles: each(bilim.principles, (r) => ({
      id: keyOf(r, 'pr'), title: [r.titleUz, r.titleRu], idea: [r.ideaUz, r.ideaRu], tips: tuples(r.tips),
      sources: Array.isArray(r.sources) ? r.sources : [],
    })),
    sources: Object.fromEntries(bilim.sources.map((s: any) => [s.key, { title: s.title, author: s.author }])),
    plans: each(plans, planOf),
    seasons: each(seasons, seasonOf),
  }
}

/* ---------- merged view ---------- */
let raw: Raw = (() => { const c = kvGet<Raw>(CACHE_KEY); return c?.v === 2 ? c : empty })()
let ready = raw !== empty
let failed = false

function build(): Content {
  const byId = new Map(raw.drills.map((d) => [d.id, d]))
  const lockedIds = new Set(raw.drills.filter((d) => d.locked).map((d) => d.id))
  setLocks('drill', lockedIds)
  setLocks('plan', new Set(raw.plans.filter((p) => p.locked).map((p) => p.id)))
  setLocks('season', new Set(raw.seasons.filter((p) => p.locked).map((p) => p.id)))
  // locked plans and programs come without their content (paywall): give them empty parts so lists still render
  const plans = raw.plans.map(({ locked: _l, ...p }) => ({ phases: { warm: [], main: [], cool: [] }, ...p }) as Template)
  return {
    drills: raw.drills.map(({ scene: _s, benefit: _b, locked: _l, ...d }) => d),
    cards: raw.cards,
    plans,
    planAges: [...TEMPLATE_AGES, ...new Set(plans.map((p) => p.ages).filter((a) => !TEMPLATE_AGES.includes(a)))],
    seasons: raw.seasons.map(({ locked: _l, ...p }) => ({ units: [], rules: [], ...p }) as SeasonProgram),
    stages: raw.stages,
    principles: raw.principles,
    sources: raw.sources,
    scene: (id) => byId.get(id)?.scene,
    benefit: (id) => byId.get(id)?.benefit,
    locked: (id) => lockedIds.has(id),
    ready,
    failed,
  }
}

let content = build()
const listeners = new Set<() => void>()
export const getContent = () => content
export const useContent = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l) } }, getContent, getContent)

const publish = () => { content = build(); listeners.forEach((l) => l()) }

let loading: Promise<void> | null = null
/** Ask the server again (start, sign-in/out, premium change, coming back to the app). */
export function refreshContent(): Promise<void> {
  if (loading) return loading
  if (failed) { failed = false; publish() } // trying again: back to "loading"
  // These addresses also answer visitors, so with an expired token the server would send a paying coach the
  // locked version. Access is asked first: that renews the token, or fails and the cached content stays.
  loading = refreshAccess()
    .then((ok) => { if (!ok) throw new Error('no answer'); return fetchAll() })
    .then((r) => {
      raw = r
      ready = true
      kvSet(CACHE_KEY, raw)
      publish()
    })
    .catch(() => { if (!ready) { failed = true; publish() } /* offline or server error: keep the cached content */ })
    .finally(() => { loading = null })
  return loading
}

export function initContent() {
  refreshContent()
  // premium switched on/off (bought, expired, academy seat): the server's locks change with it
  let premium = getAccess().premium
  subscribeAccess(() => { const p = getAccess().premium; if (p !== premium) { premium = p; refreshContent() } })
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refreshContent() })
  window.addEventListener('online', () => refreshContent())
}
