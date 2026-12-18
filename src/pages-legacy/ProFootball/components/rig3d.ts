/**
 * Realistic footballers for the 3D drill view: one rigged Mixamo player (public/3d/player.glb)
 * with motion-captured clips (public/3d/anim/*.glb). Each drill player is a clone with the kit
 * recoloured to the team; running speed blends idle → jog / dribble, and kicks and first touches are
 * driven by the drill clock, so the foot meets the ball at the moment the ball leaves or arrives.
 */
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import type { Team } from '../book/scene'
import { TEAM } from './BookPitch'

const CLIPS = ['idle', 'walk', 'jog', 'sprint', 'back', 'strafeL', 'strafeR', 'pass', 'shot', 'chip', 'receive', 'dribble'] as const
export type ClipName = (typeof CLIPS)[number]
/** one-shot clips: played by the drill clock around their contact moment */
export const ONE_SHOT: ClipName[] = ['pass', 'shot', 'chip', 'receive']

export interface Rig {
  model: THREE.Object3D
  clips: Record<ClipName, THREE.AnimationClip>
  /** second of each clip when the foot touches the ball */
  contact: Partial<Record<ClipName, number>>
  /** metres per second the clip covers when played at normal speed (before its root motion was removed) */
  pace: Partial<Record<ClipName, number>>
  height: number
}

let loading: Promise<Rig> | null = null
const BASE = '/3d/'

export function loadRig(): Promise<Rig> {
  if (!loading) loading = build().catch((e) => { loading = null; throw e })
  return loading
}

async function build(): Promise<Rig> {
  const L = new GLTFLoader()
  const [player, ...anims] = await Promise.all([L.loadAsync(BASE + 'player.glb'), ...CLIPS.map((c) => L.loadAsync(`${BASE}anim/${c}.glb`))])
  const clips = {} as Record<ClipName, THREE.AnimationClip>
  const pace: Rig['pace'] = {}
  CLIPS.forEach((c, i) => {
    const clip = anims[i].animations[0]
    clip.name = c
    // the drill moves the player; keep the hips' bounce but not their travel (Mixamo root motion)
    for (const tr of clip.tracks) {
      if (!/Hips\.position$/.test(tr.name)) continue
      const v = tr.values, n = v.length / 3
      const dx = v[(n - 1) * 3] - v[0], dz = v[(n - 1) * 3 + 2] - v[2]
      pace[c] = Math.hypot(dx, dz) / Math.max(0.01, clip.duration)
      for (let j = 0; j < n; j++) { v[j * 3] = v[0]; v[j * 3 + 2] = v[2] }
    }
    // the Mixamo "Soccer Idle" warms up (knee lifts, stretches); its first moment is a calm ready stance
    clips[c] = c === 'idle' ? THREE.AnimationUtils.subclip(clip, 'idle', 0, 24, 30) : clip
  })
  const model = player.scene
  model.traverse((o) => {
    const m = o as THREE.SkinnedMesh
    if (m.isSkinnedMesh) { m.castShadow = true; m.frustumCulled = false }
  })
  const box = new THREE.Box3().setFromObject(model)
  const contact = findContacts(model, clips)
  return { model, clips, contact, pace, height: box.max.y - box.min.y || 1.78 }
}

/** The moment of each kick: when a foot is fastest; the first touch: when the foot is furthest forward. */
function findContacts(model: THREE.Object3D, clips: Record<ClipName, THREE.AnimationClip>) {
  const out: Rig['contact'] = {}
  const probe = cloneSkinned(model)
  const mixer = new THREE.AnimationMixer(probe)
  const feet: THREE.Object3D[] = []
  probe.traverse((o) => { if (/(Left|Right)Foot$/.test(o.name)) feet.push(o) })
  if (!feet.length) return out
  const p = new THREE.Vector3()
  for (const c of ONE_SHOT) {
    const clip = clips[c]
    const act = mixer.clipAction(clip)
    act.play()
    const N = 60, prev: THREE.Vector3[] = feet.map(() => new THREE.Vector3())
    let best = -Infinity, at = clip.duration * 0.45
    for (let i = 0; i <= N; i++) {
      const time = (clip.duration * i) / N
      act.time = time
      mixer.update(0)
      probe.updateMatrixWorld(true)
      feet.forEach((f, j) => {
        f.getWorldPosition(p)
        const score = c === 'receive' ? p.z : i ? p.distanceTo(prev[j]) : -Infinity
        if (score > best && time > clip.duration * 0.15 && time < clip.duration * 0.85) { best = score; at = time }
        prev[j].copy(p)
      })
    }
    out[c] = at
    act.stop()
  }
  mixer.uncacheRoot(probe)
  return out
}

const kitCache = new Map<string, Map<string, THREE.Material>>()

/** The kit in the team's colours: shirt and socks in the team colour, shorts darker (white team: dark shorts). */
function kitMaterial(t: Team, part: 'Shirt' | 'Shorts' | 'Socks', base: THREE.Material): THREE.Material {
  let byTeam = kitCache.get(t)
  if (!byTeam) { byTeam = new Map(); kitCache.set(t, byTeam) }
  const hit = byTeam.get(part)
  if (hit) return hit
  const m = (base as THREE.MeshStandardMaterial).clone()
  const fill = new THREE.Color(TEAM[t].fill)
  const coach = t === 'c'
  if (part === 'Shirt') m.color.copy(fill)
  else if (part === 'Socks') m.color.copy(coach ? new THREE.Color('#1C2A22') : fill)
  else m.color.copy(t === 'w' || coach ? new THREE.Color('#1C2A22') : fill.clone().multiplyScalar(0.45))
  byTeam.set(part, m)
  return m
}

export interface Player3D {
  root: THREE.Group
  mixer: THREE.AnimationMixer
  act: Record<ClipName, THREE.AnimationAction>
}

export function makePlayer(rig: Rig, t: Team, scale: number): Player3D {
  const root = new THREE.Group()
  const body = cloneSkinned(rig.model)
  body.scale.setScalar(scale / rig.height)
  body.traverse((o) => {
    const m = o as THREE.SkinnedMesh
    if (!m.isSkinnedMesh) return
    const part = (['Shirt', 'Shorts', 'Socks'] as const).find((k) => m.name.includes(k))
    if (part) m.material = kitMaterial(t, part, m.material as THREE.Material)
    m.castShadow = true
    m.frustumCulled = false
  })
  root.add(body)
  const mixer = new THREE.AnimationMixer(body)
  const act = {} as Record<ClipName, THREE.AnimationAction>
  for (const c of CLIPS) {
    const a = mixer.clipAction(rig.clips[c])
    a.setEffectiveWeight(0)
    if (ONE_SHOT.includes(c)) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.paused = true }
    if (c === 'idle') { a.setLoop(THREE.LoopPingPong, Infinity); a.timeScale = 0.6 }
    a.play()
    act[c] = a
  }
  // each player starts the idle and the run at a different moment, so the group does not move in step
  const off = Math.random()
  act.idle.time = off * rig.clips.idle.duration
  for (const c of LOCO) act[c].time = off * rig.clips[c].duration
  return { root, mixer, act }
}

/** Direction of the run relative to where the body faces: forward, backwards, to its left or right. */
export type Dir = 'f' | 'b' | 'l' | 'r'
const LOCO: ClipName[] = ['walk', 'jog', 'sprint', 'back', 'strafeL', 'strafeR', 'dribble']

/**
 * Pose one player for this frame.
 * speed: units per second; dir: run direction relative to the body; carry: has the ball at the feet;
 * shot: a one-shot clip and its time on the drill clock.
 */
export function posePlayer(pl: Player3D, rig: Rig, unitsPerMetre: number, speed: number, dir: Dir, carry: boolean, dt: number, shot?: { c: ClipName; time: number }) {
  const mps = speed / unitsPerMetre
  let w1 = 1
  for (const c of ONE_SHOT) {
    const a = pl.act[c]
    if (shot && shot.c === c && shot.time >= 0 && shot.time <= rig.clips[c].duration) {
      const d = rig.clips[c].duration
      const w = Math.min(1, shot.time / 0.18, (d - shot.time) / 0.25)
      a.time = shot.time
      a.setEffectiveWeight(w)
      w1 = 1 - w
    } else a.setEffectiveWeight(0)
  }
  // how much the player moves at all, then which runs: walk → jog → sprint by speed,
  // a backward or sideways jog when the body faces the ball, the dribble when the ball is at the feet
  const move = THREE.MathUtils.clamp((mps - 0.2) / 0.7, 0, 1)
  const w: Partial<Record<ClipName, number>> = {}
  if (carry) w.dribble = 1
  else if (dir === 'b') w.back = 1
  else if (dir === 'l') w.strafeL = 1
  else if (dir === 'r') w.strafeR = 1
  else {
    const pw = rig.pace.walk ?? 1.6, pj = rig.pace.jog ?? 2.3, ps = rig.pace.sprint ?? 5.6
    if (mps <= pw) w.walk = 1
    else if (mps <= pj) { const f = (mps - pw) / (pj - pw); w.walk = 1 - f; w.jog = f }
    else { const f = Math.min(1, (mps - pj) / (ps - pj)); w.jog = 1 - f; w.sprint = f }
  }
  for (const c of LOCO) {
    const k = (w[c] ?? 0) * move * w1
    pl.act[c].setEffectiveWeight(k)
    // feet keep pace with the ground: each run plays as fast as the player really moves
    if (k > 0) pl.act[c].timeScale = THREE.MathUtils.clamp(mps / (rig.pace[c] ?? 2.3), 0.5, 2.2)
  }
  pl.act.idle.setEffectiveWeight((1 - move) * w1)
  pl.mixer.update(dt)
}
