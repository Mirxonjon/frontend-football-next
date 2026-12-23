import type { BookScene } from './book/scene'
import type { SeasonPlan } from './season'

export type Lang = 'uz' | 'ru'
export type Text = { uz: string; ru: string }
export type Category = 'tech' | 'tact' | 'phys' | 'gk'
export type Phase = 'warm' | 'main' | 'cool'
export type Diagram = 'dribble' | 'pass' | 'rondo' | 'smallgame' | 'sprint' | 'warmup' | 'shoot' | 'gk' | 'duel' | 'overload'

export interface Drill {
  id: string
  cat: Category
  dia: Diagram
  age: string
  min: number
  name: Text
  desc: Text
  equip: Text
  players?: string
  /** Short coaching points shown on the drill card and in run mode. */
  points?: Text[]
  /** Key of SOURCES when the drill comes from a book. */
  source?: string
  custom?: boolean
  /** the coach's own drawing (tactics board), animated like the book drills */
  scene?: BookScene
  /** video added by the admin (YouTube link or uploaded file URL) */
  video?: string
}

export interface Player {
  id: string
  name: string
  num: number
  pos: 'GK' | 'DF' | 'MF' | 'FW'
  group: string
  /** year of birth (e.g. 2014); kept in step with `birth` */
  born?: number
  /** full date of birth YYYY-MM-DD */
  birth?: string
  foot?: 'R' | 'L' | 'B'
  /** boy / girl: picks the right age norms for the tests (not set = boy) */
  sex?: 'm' | 'f'
  /** second position */
  pos2?: 'GK' | 'DF' | 'MF' | 'FW'
  /** small square JPEG (data URL, ~20 KB), so it syncs and works offline */
  photo?: string
  /** in the team since YYYY-MM-DD */
  joined?: string
  phone?: string
  /** older field: parent's name and phone in one line */
  parent?: string
  parentName?: string
  parentPhone?: string
  school?: string
  /** allergies, past injuries, things the coach must know */
  medical?: string
  /** who to call in an emergency (name, relation, phone) */
  emergency?: string
  /** personal development goals, e.g. "pass with the left foot" */
  goals?: { id: string; text: string; done?: boolean; date: string }[]
  /** achievements and awards */
  awards?: { id: string; text: string; date: string }[]
  note?: string
}

/** why a player was late or missed a session (absent without a reason = no entry) */
export type AttWhy = 'late' | 'ill' | 'inj' | 'exc'

/** One assessment of a player on one day: test results, 1–5 marks and the coach's comment. */
export interface Eval {
  id: string
  pid: string
  date: string // YYYY-MM-DD
  tests?: Record<string, number>
  marks?: Record<string, number>
  note?: string
}

/** A field test the coach made; its results are kept in Eval.tests under this id. */
export interface OwnTest {
  id: string
  name: string
  area: 'phys' | 'tech'
  unit: 's' | 'sm' | 'm' | 'marta' | '/10'
  better: 'low' | 'high'
  how?: string
  /** taken off the list; the results stay */
  hidden?: boolean
}

export interface Session {
  id: string
  date: string // YYYY-MM-DD
  time: string // HH:MM
  group: string
  goal: string
  notes?: string
  phases: Record<Phase, string[]>
  att: Record<string, boolean>
  /** late (with att = true) or the reason of an absence (att = false) */
  attWhy?: Record<string, AttWhy>
  /** players whose mark was taken off here: tells the server to remove it (the server does not send it back) */
  attDel?: string[]
  /** konspekt fields: the session's tasks (educational, developmental…), place and equipment */
  tasks?: string
  place?: string
  equip?: string
}

export interface MatchEvent {
  id: string
  t: 'goal' | 'against' | 'sub' | 'yellow' | 'red'
  /** minute of the match */
  m: number
  /** scorer, player coming on, or the one shown the card */
  p?: string
  /** assist, or player going off */
  a?: string
}

/** One match of a group (match.ts has the rules). */
export interface Match {
  id: string
  date: string // YYYY-MM-DD
  time?: string // HH:MM
  group: string
  rival: string
  place?: string
  home: boolean
  kind: 'friendly' | 'league' | 'cup'
  /** players a side */
  size: 7 | 8 | 9 | 10 | 11
  periods: number
  /** minutes in a period */
  len: number
  formation: string
  /** starting players by place of the formation (0 = keeper) */
  lineup: (string | null)[]
  /** players of the group who are not at this match */
  out?: string[]
  events: MatchEvent[]
  /** stopwatch: period (from 0), seconds played in it, and since when it has been running (ms) */
  clock?: { p: number; sec: number; at?: number }
  done?: boolean
  /** minutes the match lasted, when not the full time */
  end?: number
  /** score typed in by hand */
  us?: number
  them?: number
  /** minutes corrected by hand, by player */
  mins?: Record<string, number>
  /** 1–5 marks, for the coach only */
  marks?: Record<string, number>
  notes?: string
}

export type PayHow = 'cash' | 'card' | 'click' | 'payme'
/** A line of the fee ledger (ledger.ts has the rules): a monthly fee from some month on, or a payment received. */
export type LedgerItem =
  | { id: string; t: 'fee'; /** YYYY-MM */ from: string; group?: string; player?: string; /** so'm; a player's fee without it = as the group */ sum?: number }
  | { id: string; t: 'pay'; month: string; player: string; group?: string; sum: number; date?: string; how?: PayHow }

export type CoachRole = 'head' | 'assist' | 'gk' | 'fit' | 'youth' | 'other'

/** The coach's own profile (one record, id 'me'); synced like everything else, the photo is a small data URL. */
export interface CoachProfile {
  id: 'me'
  name?: string
  /** small square JPEG (data URL), so it syncs and works offline */
  photo?: string
  role?: CoachRole
  club?: string
  city?: string
  licence?: string
  /** year the coach started coaching */
  since?: number
  /** age groups the coach works with, free text (e.g. "U8–U12") */
  ages?: string
  phone?: string
  telegram?: string
  about?: string
}

/** Everything that is synced between devices. */
export interface AppData {
  version: 1
  updatedAt: number
  groups: string[]
  sessions: Session[]
  players: Player[]
  customDrills: Drill[]
  favorites?: string[]
  /** the coach's season plans (programme + start date) */
  seasons?: SeasonPlan[]
  /** player assessments (tests, marks, comments) for the development card */
  evals?: Eval[]
  matches?: Match[]
  ledger?: LedgerItem[]
  ownTests?: OwnTest[]
  /** the coach's own profile: an array with one item so it syncs item by item like the rest */
  profile?: CoachProfile[]
}

export const PHASES: Phase[] = ['warm', 'main', 'cool']
export const CATEGORIES: Category[] = ['tech', 'tact', 'phys', 'gk']

export type Topic = 'method' | 'game' | 'kids' | 'physical' | 'pro'
export interface KnowledgeCard {
  id: string
  topic: Topic
  title: Text
  idea: Text
  tips: Text[]
  source: string
  video?: string
}

export interface Template {
  id: string
  ages: string
  group: string
  title: Text
  focus: Text
  phases: Record<Phase, string[]>
  source: string
}
