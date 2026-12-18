/**
 * 3D view of a drill animation (three.js), loaded only when the coach turns it on.
 *
 * It plays the same scene data as the flat animation (frameAt with the flowing timeline), so the
 * drill is identical; only the picture changes: a lit pitch seen at an angle, footballers with
 * jointed legs and arms who run, turn and kick, a ball that rolls and flies, cones and goals in 3D.
 * Drawing units are kept as world units (pitch 200 × 110, y of the drawing = z of the world).
 */
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { frameAt, isLob, isShot, tracks, type BookScene, type ConeColor, type Item, type Pt, type Team } from '../book/scene'
import { TEAM, fieldItem, viewOf } from './BookPitch'
import { loadRig, makePlayer, posePlayer, type ClipName, type Dir, type Player3D, type Rig } from './rig3d'

const CONE: Record<ConeColor, string> = { o: '#F28A30', y: '#F6D83A', r: '#E3463B', b: '#3D7FE6', w: '#FFFFFF' }
const SKIN = ['#E8B992', '#C98E66', '#8D5A3B', '#F1C8A5']
const HAIR = ['#2B1D14', '#120D0A', '#5A3A22', '#3A2A1C']

/** Items drawn as 3D objects; everything else (lines, zones, letters) is painted on the grass. */
const SOLID = new Set(['cone', 'cones', 'goal', 'mini', 'pole', 'flag', 'dummy', 'ball', 'barrier', 'hurdle', 'disc', 'hoop', 'arc', 'traffic'])

// ---------- the pitch texture: the flat drawing's markings, painted onto the grass ----------

/** The markings drawn on the grass (rendered hidden by the component, then copied into the texture). */
function GrassSvg({ scene }: { scene: BookScene }) {
  const items = scene.field.flatMap((it, i): [Item, number][] => {
    if (SOLID.has(it[0])) return []
    if (it[0] === 'area') return [[['area', it[1], it[2], it[3], it[4]], i]]
    return [[it, i]]
  })
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 110" width="2048" height="1126" fontFamily="Arial, Helvetica, sans-serif">
      <defs>
        <pattern id="g3net" width="1.6" height="1.6" patternUnits="userSpaceOnUse"><rect width="1.6" height="1.6" fill="rgba(255,255,255,.25)" /></pattern>
        <radialGradient id="g3lt" cx="50%" cy="50%" r="70%"><stop offset="0" stopColor="#fff" stopOpacity="0.06" /><stop offset="1" stopColor="#000" stopOpacity="0.10" /></radialGradient>
      </defs>
      <rect width="200" height="110" fill="#4F8E33" />
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={i * 20} width={10} height={110} fill="#5A9B3B" />)}
      <rect width="200" height="110" fill="url(#g3lt)" />
      {items.map(([it, i]) => fieldItem(it, i, 'g3net', scene.fs?.[i]))}
    </svg>
  )
}

function pitchTexture(svg: string, maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 2048; c.height = 1126
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#4F8E33'; ctx.fillRect(0, 0, c.width, c.height)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = maxAniso
  const img = new Image()
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  img.onerror = () => URL.revokeObjectURL(url)
  img.onload = () => {
    ctx.drawImage(img, 0, 0, c.width, c.height)
    // fine grain so the grass does not look like plastic up close
    const d = ctx.getImageData(0, 0, c.width, c.height), px = d.data
    for (let i = 0; i < px.length; i += 4) { const n = (Math.random() - 0.5) * 14; px[i] += n; px[i + 1] += n; px[i + 2] += n * 0.6 }
    ctx.putImageData(d, 0, 0)
    tex.needsUpdate = true
    URL.revokeObjectURL(url)
  }
  img.src = url
  return tex
}

// ---------- small canvas textures ----------

function labelTexture(t: Team, text: string): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = c.height = 128
  const g = c.getContext('2d')!
  const col = TEAM[t]
  g.beginPath(); g.arc(64, 64, 54, 0, Math.PI * 2)
  g.fillStyle = col.fill; g.fill()
  g.lineWidth = 9; g.strokeStyle = col.stroke; g.stroke()
  g.fillStyle = col.text; g.font = `800 ${text.length > 1 ? 58 : 68}px system-ui, sans-serif`
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 64, 68)
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function shirtNumberTexture(text: string, ink: string): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = c.height = 64
  const g = c.getContext('2d')!
  g.fillStyle = ink; g.font = '800 46px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
  g.fillText(text, 32, 35)
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function ballTexture(): THREE.CanvasTexture {
  // equirectangular map: white with black pentagon-like patches spread over the sphere
  const c = document.createElement('canvas'); c.width = 256; c.height = 128
  const g = c.getContext('2d')!
  g.fillStyle = '#FAFAFA'; g.fillRect(0, 0, 256, 128)
  g.fillStyle = '#1B1F1D'
  const spot = (u: number, v: number, r: number) => {
    g.beginPath()
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; g.lineTo(u + Math.cos(a) * r * 1.6, v + Math.sin(a) * r) }
    g.closePath(); g.fill()
  }
  for (let i = 0; i < 5; i++) { spot(i * 51.2 + 10, 34, 11); spot(i * 51.2 + 36, 94, 11) }
  g.fillRect(0, 0, 256, 7); g.fillRect(0, 121, 256, 7)
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

// ---------- a footballer ----------

const mat = (color: string, rough = 0.62) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 })
const shade = (hex: string, f: number) => { const c = new THREE.Color(hex); c.multiplyScalar(f); return c }

interface Figure {
  root: THREE.Group; body: THREE.Group; torso: THREE.Group
  hipL: THREE.Group; hipR: THREE.Group; kneeL: THREE.Group; kneeR: THREE.Group
  shL: THREE.Group; shR: THREE.Group; elL: THREE.Group; elR: THREE.Group
  phase: number; amp: number; yaw: number; last: Pt | null
}

/** Shared shapes (metres; the figure is scaled to the drawing). */
const GEO = {
  torso: new THREE.CapsuleGeometry(0.17, 0.32, 6, 14),
  shorts: new THREE.CapsuleGeometry(0.16, 0.1, 6, 14),
  thigh: new THREE.CapsuleGeometry(0.075, 0.3, 5, 10),
  shin: new THREE.CapsuleGeometry(0.06, 0.32, 5, 10),
  boot: new THREE.BoxGeometry(0.1, 0.07, 0.24),
  upper: new THREE.CapsuleGeometry(0.055, 0.22, 5, 10),
  fore: new THREE.CapsuleGeometry(0.045, 0.22, 5, 10),
  head: new THREE.SphereGeometry(0.115, 18, 14),
  hair: new THREE.SphereGeometry(0.12, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
  neck: new THREE.CylinderGeometry(0.05, 0.055, 0.08, 10),
  num: new THREE.PlaneGeometry(0.22, 0.22),
}

function limb(geo: THREE.BufferGeometry, m: THREE.Material, len: number): THREE.Mesh {
  const me = new THREE.Mesh(geo, m)
  me.position.y = -len / 2
  me.castShadow = true
  return me
}

function makeFigure(t: Team, label: string | undefined, seed: number, scale: number): Figure {
  const col = TEAM[t]
  const coach = t === 'c'
  const shirt = mat(col.fill, 0.7)
  const shorts = mat(coach ? '#1C2A22' : t === 'w' ? '#1C2A22' : shade(col.fill, 0.55).getStyle(), 0.75)
  const socks = mat(coach ? '#1C2A22' : col.fill, 0.75)
  const skin = mat(SKIN[seed % SKIN.length], 0.55)
  const hair = mat(HAIR[(seed >> 2) % HAIR.length], 0.9)
  const boot = mat('#151515', 0.4)

  const root = new THREE.Group()
  const body = new THREE.Group(); root.add(body)
  const s = scale
  body.scale.setScalar(s)

  // hips at 0.94 m
  const pelvis = new THREE.Group(); pelvis.position.y = 0.94; body.add(pelvis)
  const sh = new THREE.Mesh(GEO.shorts, shorts); sh.scale.set(1.15, 1, 0.8); sh.position.y = 0.02; sh.castShadow = true; pelvis.add(sh)

  const torso = new THREE.Group(); torso.position.y = 0.08; pelvis.add(torso)
  const chest = new THREE.Mesh(GEO.torso, shirt); chest.scale.set(1.2, 1, 0.72); chest.position.y = 0.27; chest.castShadow = true; torso.add(chest)
  const neck = new THREE.Mesh(GEO.neck, skin); neck.position.y = 0.6; torso.add(neck)
  const head = new THREE.Mesh(GEO.head, skin); head.position.y = 0.72; head.castShadow = true; torso.add(head)
  const hr = new THREE.Mesh(GEO.hair, hair); hr.position.y = 0.735; hr.rotation.x = -0.25; torso.add(hr)
  if (label) {
    const ink = col.text
    const n = new THREE.Mesh(GEO.num, new THREE.MeshBasicMaterial({ map: shirtNumberTexture(label, ink), transparent: true }))
    n.position.set(0, 0.32, -0.13); n.rotation.y = Math.PI; torso.add(n)
  }

  const leg = (side: number) => {
    const hip = new THREE.Group(); hip.position.set(0.09 * side, 0, 0); pelvis.add(hip)
    hip.add(limb(GEO.thigh, skin, 0.44))
    const knee = new THREE.Group(); knee.position.y = -0.44; hip.add(knee)
    knee.add(limb(GEO.shin, socks, 0.44))
    const b = new THREE.Mesh(GEO.boot, boot); b.position.set(0, -0.46, 0.05); b.castShadow = true; knee.add(b)
    return { hip, knee }
  }
  const L = leg(1), R = leg(-1)

  const arm = (side: number) => {
    const shd = new THREE.Group(); shd.position.set(0.22 * side, 0.47, 0); torso.add(shd)
    shd.add(limb(GEO.upper, shirt, 0.3))
    const el = new THREE.Group(); el.position.y = -0.3; shd.add(el)
    el.add(limb(GEO.fore, skin, 0.3))
    shd.rotation.z = 0.12 * side
    return { shd, el }
  }
  const AL = arm(1), AR = arm(-1)

  // number disc above the head, as on a tactics board, so every player can be named from any angle
  if (label) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTexture(t, label), depthTest: false }))
    sp.scale.setScalar(0.5 * s); sp.position.y = 2.25 * s; sp.renderOrder = 10
    root.add(sp)
  }
  return { root, body, torso, hipL: L.hip, hipR: R.hip, kneeL: L.knee, kneeR: R.knee, shL: AL.shd, shR: AR.shd, elL: AL.el, elR: AR.el, phase: seed * 0.7, amp: 0, yaw: 0, last: null }
}

/** Pose a figure: a run cycle driven by the distance covered (feet do not slide), or a kick. */
function pose(f: Figure, speed: number, dt: number, kick: number, step: number) {
  const target = Math.min(1, speed / 14)
  f.amp += (target - f.amp) * Math.min(1, dt * 8)
  f.phase += step
  const a = f.amp, p = f.phase
  const sw = Math.sin(p)
  f.hipL.rotation.x = -sw * 0.75 * a
  f.hipR.rotation.x = sw * 0.75 * a
  f.kneeL.rotation.x = (0.15 + Math.max(0, Math.cos(p)) * 1.1) * a
  f.kneeR.rotation.x = (0.15 + Math.max(0, -Math.cos(p)) * 1.1) * a
  f.shL.rotation.x = sw * 0.7 * a
  f.shR.rotation.x = -sw * 0.7 * a
  f.elL.rotation.x = -(0.35 + 0.9 * a)
  f.elR.rotation.x = -(0.35 + 0.9 * a)
  f.torso.rotation.x = 0.16 * a
  f.body.position.y = Math.abs(Math.cos(p)) * 0.05 * a * f.body.scale.y
  // standing: a slow breath and slightly bent knees, ready to play
  if (a < 0.3) {
    const br = Math.sin(performance.now() / 700 + f.phase) * 0.02 * (1 - a)
    f.shL.rotation.x += br; f.shR.rotation.x -= br
    f.kneeL.rotation.x += 0.12 * (1 - a); f.kneeR.rotation.x += 0.12 * (1 - a)
    f.hipL.rotation.x -= 0.06 * (1 - a); f.hipR.rotation.x -= 0.06 * (1 - a)
  }
  if (kick > 0 && kick < 1) {
    // back-swing, strike (contact at about 0.6), follow-through
    const k = kick
    const hip = k < 0.45 ? 0.7 * (k / 0.45) : k < 0.75 ? 0.7 - 1.9 * ((k - 0.45) / 0.3) : -1.2 * (1 - (k - 0.75) / 0.25)
    const knee = k < 0.45 ? 1.4 * (k / 0.45) : k < 0.75 ? 1.4 * (1 - (k - 0.45) / 0.3) : 0.1
    f.hipR.rotation.x = hip; f.kneeR.rotation.x = knee
    f.hipL.rotation.x = 0.1; f.kneeL.rotation.x = 0.25
    f.shL.rotation.x = -0.5 * Math.sin(Math.PI * k); f.shL.rotation.z = 0.5 * Math.sin(Math.PI * k) + 0.12
    f.torso.rotation.x = -0.12 * Math.sin(Math.PI * k)
  } else f.shL.rotation.z = 0.12
}

// ---------- equipment ----------

function equipment(scene: BookScene, add: (o: THREE.Object3D) => void) {
  const white = mat('#F4F4F4', 0.4)
  const netMat = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.28, side: THREE.DoubleSide, roughness: 1 })
  const coneGeo = new THREE.ConeGeometry(1.05, 2.6, 20, 1, true)
  const baseGeo = new THREE.CylinderGeometry(1.55, 1.55, 0.18, 20)
  const coneAt = (x: number, y: number, c: ConeColor = 'o', s = 1) => {
    const g = new THREE.Group()
    const m = mat(CONE[c], 0.5)
    const top = new THREE.Mesh(coneGeo, m); top.position.y = 1.4; top.castShadow = true
    const base = new THREE.Mesh(baseGeo, m); base.position.y = 0.09; base.castShadow = true
    g.add(top, base); g.position.set(x - 100, 0, y - 55); g.scale.setScalar(s)
    add(g)
  }
  const ballGeo = new THREE.SphereGeometry(1.25, 20, 14)
  const ballMat = new THREE.MeshStandardMaterial({ map: ballTexture(), roughness: 0.45 })
  const post = (x: number, z: number, h: number, r: number, m: THREE.Material) => {
    const me = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 10), m); me.position.set(x, h / 2, z); me.castShadow = true; return me
  }
  scene.field.forEach((it, i) => {
    const s = scene.fs?.[i] ?? 1
    switch (it[0]) {
      case 'area': {
        const [, x, y, w, h, cc] = it
        if (!cc) break
        const col = (cc.length > 1 ? cc[1] : 'o') as ConeColor
        const pts: Pt[] = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]
        if (cc[0] === 'm') pts.push([x + w / 2, y], [x + w / 2, y + h], [x, y + h / 2], [x + w, y + h / 2])
        pts.forEach(([a, b]) => coneAt(a, b, col))
        break
      }
      case 'cone': coneAt(it[1], it[2], it[3], s); break
      case 'cones': { const [, c, xs] = it; for (let j = 0; j + 1 < xs.length; j += 2) coneAt(xs[j], xs[j + 1], c); break }
      case 'goal': case 'mini': {
        const [, x, y, dir] = it
        const mini = it[0] === 'mini'
        const w = (it[4] ?? (mini ? 9 : 22)) * s, d = (mini ? 3 : 4.5) * s * 1.4, h = w * (mini ? 0.42 : 0.33)
        const r = mini ? 0.3 : 0.42
        const m = mini ? mat('#E3463B', 0.5) : white
        const g = new THREE.Group()
        // built opening towards +x, then turned to face its direction
        g.add(post(0, -w / 2, h, r, m), post(0, w / 2, h, r, m))
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w + r * 2, 10), m); bar.rotation.x = Math.PI / 2; bar.position.set(0, h, 0); bar.castShadow = true; g.add(bar)
        const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), netMat); back.rotation.y = Math.PI / 2; back.position.set(-d, h / 2, 0); g.add(back)
        const top = new THREE.Mesh(new THREE.PlaneGeometry(d, w), netMat); top.rotation.x = -Math.PI / 2; top.position.set(-d / 2, h, 0); g.add(top)
        for (const sd of [-1, 1]) { const side = new THREE.Mesh(new THREE.PlaneGeometry(d, h), netMat); side.position.set(-d / 2, h / 2, (sd * w) / 2); g.add(side) }
        g.rotation.y = dir === 'r' ? 0 : dir === 'l' ? Math.PI : dir === 'u' ? Math.PI / 2 : -Math.PI / 2
        // the drawing's x, y is the goal mouth; for up/down goals the mouth sits on the far edge of the net
        g.position.set(x - 100, 0, y - 55)
        add(g)
        break
      }
      case 'pole': { const g = new THREE.Group(); g.add(post(0, 0, 9 * s, 0.32, mat('#E3463B', 0.45))); const b = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.4, 0.3, 14), mat('#B22A22')); b.position.y = 0.15; g.add(b); g.position.set(it[1] - 100, 0, it[2] - 55); add(g); break }
      case 'flag': {
        const g = new THREE.Group(); g.add(post(0, 0, 9 * s, 0.22, white))
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(3.2 * s, 2.2 * s), new THREE.MeshStandardMaterial({ color: '#E3463B', side: THREE.DoubleSide }))
        fl.position.set(1.6 * s, 7.8 * s, 0); g.add(fl); g.position.set(it[1] - 100, 0, it[2] - 55); add(g); break
      }
      case 'dummy': {
        const g = new THREE.Group(), m = mat('#F2C53D', 0.6)
        const b = new THREE.Mesh(new THREE.CapsuleGeometry(1.4, 5, 6, 14), m); b.position.y = 4.5; b.scale.z = 0.6; b.castShadow = true
        const hd = new THREE.Mesh(new THREE.SphereGeometry(1.1, 14, 10), m); hd.position.y = 9; hd.castShadow = true
        g.add(b, hd, post(0, 0, 1.2, 0.2, mat('#5A4A12'))); g.position.set(it[1] - 100, 0, it[2] - 55); g.scale.setScalar(s); add(g); break
      }
      case 'ball': { const b = new THREE.Mesh(ballGeo, ballMat); b.position.set(it[1] - 100, 1.25, it[2] - 55); b.castShadow = true; add(b); break }
      case 'disc': { const d = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.3, 0.4, 18), mat(CONE[it[3] ?? 'y'])); d.position.set(it[1] - 100, 0.2, it[2] - 55); d.castShadow = true; add(d); break }
      case 'hoop': { const h = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.25, 8, 32), mat(it[3] ? CONE[it[3]] : '#1C2A22')); h.rotation.x = Math.PI / 2; h.position.set(it[1] - 100, 0.25, it[2] - 55); add(h); break }
      case 'hurdle': case 'barrier': case 'arc': {
        const g = new THREE.Group(), m = mat('#F6D83A', 0.5)
        const hh = it[0] === 'barrier' ? 3 : 1.8
        g.add(post(-3.6, 0, hh, 0.2, m), post(3.6, 0, hh, 0.2, m))
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 7.6, 8), m); bar.rotation.z = Math.PI / 2; bar.position.y = hh; bar.castShadow = true; g.add(bar)
        if (it[0] === 'hurdle' && it[3]) g.rotation.y = Math.PI / 2
        g.position.set(it[1] - 100, 0, it[2] - 55); g.scale.setScalar(s); add(g); break
      }
      case 'traffic': { const tl = new THREE.Mesh(new THREE.BoxGeometry(2, 6, 1), mat('#1C2A22')); tl.position.set(it[1] - 100, 3, it[2] - 55); tl.castShadow = true; add(tl); break }
    }
  })
  return { ballGeo, ballMat }
}

/** Where the drill happens: every player's positions and the equipment, with a margin, inside the drawing. */
function bounds(scene: BookScene): [number, number, number, number] {
  const xs: number[] = [], ys: number[] = []
  for (const p of scene.players) for (const st of p.p) { const pts = (Array.isArray(st[0]) ? st : [st]) as Pt[]; for (const q of pts) { xs.push(q[0]); ys.push(q[1]) } }
  for (const it of scene.field) {
    if (it[0] === 'pitch' || it[0] === 'text' || it[0] === 'mark') continue
    if (it[0] === 'cones') { const v = it[2]; for (let j = 0; j + 1 < v.length; j += 2) { xs.push(v[j]); ys.push(v[j + 1]) } continue }
    if (typeof it[1] === 'number' && typeof it[2] === 'number') { xs.push(it[1]); ys.push(it[2]) }
    if ((it[0] === 'area' || it[0] === 'zone') && typeof it[3] === 'number') { xs.push(it[1] + it[3]); ys.push(it[2] + (it[4] as number)) }
    if ((it[0] === 'line' || it[0] === 'ladder') && typeof it[3] === 'number') { xs.push(it[3]); ys.push(it[4] as number) }
  }
  const [vx, vw] = viewOf(scene)
  if (!xs.length) return [vx, vx + vw, 0, 110]
  const m = 10
  let a = Math.max(vx, Math.min(...xs) - m), b = Math.min(vx + vw, Math.max(...xs) + m)
  let c = Math.max(0, Math.min(...ys) - m), d = Math.min(110, Math.max(...ys) + m)
  // never closer than a 70 × 45 window, so small drills keep some pitch around them
  if (b - a < 70) { const mid = (a + b) / 2; a = mid - 35; b = mid + 35 }
  if (d - c < 45) { const mid = (c + d) / 2; c = mid - 22.5; d = mid + 22.5 }
  return [a, b, c, d]
}

// ---------- the stadium around the pitch ----------

function seatTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256
  const g = c.getContext('2d')!
  g.fillStyle = '#2A3A46'; g.fillRect(0, 0, 256, 256)
  for (let y = 0; y < 256; y += 16) {
    g.fillStyle = '#3E5868'; g.fillRect(0, y + 4, 256, 8)
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, y + 12, 256, 2)
    for (let x = 0; x < 256; x += 12) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y + 4, 1.5, 8) }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

/** Advertising boards and sloped stands on all four sides (our own plain design, no logos). */
function stadium(add: (o: THREE.Object3D) => void) {
  const seats = seatTexture()
  const board = new THREE.MeshStandardMaterial({ color: '#1F4F3A', roughness: 0.6 })
  const strip = new THREE.MeshStandardMaterial({ color: '#E9F2EC', emissive: '#E9F2EC', emissiveIntensity: 0.15 })
  const concrete = new THREE.MeshStandardMaterial({ color: '#8C9297', roughness: 0.9 })
  const side = (len: number, dist: number, rot: number) => {
    const g = new THREE.Group()
    const b = new THREE.Mesh(new THREE.BoxGeometry(len, 3.2, 0.6), board); b.position.set(0, 1.6, -dist); b.castShadow = true; g.add(b)
    const st = new THREE.Mesh(new THREE.BoxGeometry(len, 0.5, 0.62), strip); st.position.set(0, 2.6, -dist); g.add(st)
    const wall = new THREE.Mesh(new THREE.BoxGeometry(len + 40, 6, 1), concrete); wall.position.set(0, 3, -dist - 10); g.add(wall)
    const tex = seats.clone(); tex.repeat.set((len + 40) / 12, 4); tex.needsUpdate = true
    const stand = new THREE.Mesh(new THREE.PlaneGeometry(len + 40, 70), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }))
    stand.rotation.x = -Math.PI / 2 + 0.6
    stand.position.set(0, 6 + 35 * Math.sin(0.6), -dist - 10.5 - 35 * Math.cos(0.6))
    g.add(stand)
    g.rotation.y = rot
    add(g)
  }
  side(230, 66, 0); side(230, 66, Math.PI); side(140, 112, Math.PI / 2); side(140, 112, -Math.PI / 2)
}

// ---------- the component ----------

export default function Pitch3D({ scene, t, flow, maxHeight }: { scene: BookScene; t: number; flow?: number[]; maxHeight?: number }) {
  const host = useRef<HTMLDivElement>(null)
  const grassRef = useRef<HTMLDivElement>(null)
  const tRef = useRef(t)
  tRef.current = t

  useEffect(() => {
    const el = host.current
    if (!el) return
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    renderer.outputColorSpace = THREE.SRGBColorSpace
    el.appendChild(renderer.domElement)

    const world = new THREE.Scene()
    world.background = new THREE.Color('#9CC7E6')
    world.fog = new THREE.Fog('#9CC7E6', 320, 620)

    // light: soft sky + a low sun for readable shadows
    world.add(new THREE.HemisphereLight('#EAF4FF', '#35552A', 1.35))
    const sun = new THREE.DirectionalLight('#FFF4E0', 2.4)
    sun.position.set(-45, 210, 70)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    Object.assign(sun.shadow.camera, { left: -125, right: 125, top: 85, bottom: -85, near: 10, far: 400 })
    sun.shadow.bias = -0.0004
    sun.shadow.normalBias = 0.6
    world.add(sun)

    // grass around the pitch, then the pitch with the drill's markings
    const outer = new THREE.Mesh(new THREE.PlaneGeometry(900, 700), new THREE.MeshStandardMaterial({ color: '#3F7A2A', roughness: 1 }))
    outer.rotation.x = -Math.PI / 2; outer.position.y = -0.05; outer.receiveShadow = true
    world.add(outer)
    const markup = grassRef.current?.innerHTML ?? ''
    const tex = pitchTexture(markup.includes('xmlns=') ? markup : markup.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'), renderer.capabilities.getMaxAnisotropy())
    const pitch = new THREE.Mesh(new THREE.PlaneGeometry(200, 110), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }))
    pitch.rotation.x = -Math.PI / 2; pitch.receiveShadow = true
    world.add(pitch)

    const { ballGeo, ballMat } = equipment(scene, (o) => world.add(o))
    stadium((o) => world.add(o))

    // players: a figure is about 1.8 m tall; on the drawing scale that is 10 units (bigger than life, as on a tactics board)
    const H = 12 * (scene.ps ?? 1)
    const figs = scene.players.map((p, i) => {
      const f = makeFigure(p.t, p.l, i * 7 + p.id.length, H / 1.8)
      world.add(f.root)
      return f
    })
    // the real footballers replace the simple figures as soon as the model has downloaded
    let rig: Rig | null = null, real: Player3D[] | null = null, gone = false
    loadRig().then((r) => {
      if (gone) return
      rig = r
      real = scene.players.map((p) => { const pl = makePlayer(r, p.t, H); world.add(pl.root); return pl })
      figs.forEach((f) => { f.body.visible = false })
    }).catch(() => { /* keep the simple figures */ })
    // a real ball is 22 cm across: about 0.75 units at the players' size (a little bigger, so it reads)
    const ballR = 0.9 * (scene.bs ?? 1)
    const idx = new Map(scene.players.map((p, i) => [p.id, i]))
    const balls: THREE.Mesh[] = []
    const ballMesh = () => { const b = new THREE.Mesh(ballGeo, ballMat); b.scale.setScalar((scene.bs ?? 1) * 0.72); b.castShadow = true; world.add(b); return b }

    // camera: from the near touchline, high enough to read the shape of the drill, framed on where the drill happens
    const [x0, x1, y0, y1] = bounds(scene)
    const vw = x1 - x0, vd = y1 - y0
    const cx = (x0 + x1) / 2 - 100, cz = (y0 + y1) / 2 - 55
    const camera = new THREE.PerspectiveCamera(34, 1, 1, 1500)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.minPolarAngle = 0.15
    controls.maxPolarAngle = 1.32
    controls.minDistance = 40
    controls.maxDistance = 520
    controls.target.set(cx, 0, cz)

    const fit = () => {
      const w = el.clientWidth || 600, h = el.clientHeight || 360
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      const el0 = 0.78 // ~45° above the grass
      const vf = (camera.fov * Math.PI) / 360, hf = Math.atan(Math.tan(vf) * camera.aspect)
      const d = Math.max((vw * 0.55) / Math.tan(hf), (vd * Math.sin(el0) * 0.62) / Math.tan(vf) + vd * 0.25, 60)
      camera.position.set(cx, d * Math.sin(el0), cz + d * Math.cos(el0))
      camera.lookAt(controls.target)
      camera.updateProjectionMatrix()
      controls.update()
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)

    const trs = tracks(scene)
    let raf = 0, last = performance.now()
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      const tt = tRef.current
      controls.update()
      const fr = frameAt(scene, tt, flow)
      // who is kicking: a ball that leaves its owner in this step (kick window around the release)
      const k = Math.floor(tt), raw = tt - k
      const kick = new Map<string, number>()
      const shots = new Map<string, { c: ClipName; time: number }>()
      const carry = new Set<string>()
      const sec = flow?.[Math.min(k, (flow?.length ?? 1) - 1)] ?? 2
      if (k < scene.steps - 1) for (const tr of trs) {
        const b0 = tr[k], b1 = tr[k + 1]
        if (typeof b0 === 'string' && b0 === b1) carry.add(b0)
        if (typeof b0 === 'string' && b0 !== b1 && b1 !== 0) {
          kick.set(b0, raw / 0.16)
          // the strike lands when the ball leaves (10% into the step), the first touch when it arrives (85%)
          const c: ClipName = isShot(b1) ? 'shot' : isLob(b1) ? 'chip' : 'pass'
          if (rig) shots.set(b0, { c, time: (rig.contact[c] ?? 0.6) + (raw - 0.1) * sec })
        }
        if (typeof b1 === 'string' && b0 !== b1 && b0 !== 0 && rig) shots.set(b1, { c: 'receive', time: (rig.contact.receive ?? 0.5) + (raw - 0.85) * sec })
      }
      const ballsNow = fr.balls3
      // with the real players the ball follows their feet: each pass goes from the kicker's foot at the
      // strike to the receiver's foot at the first touch, and the kicker turns to face the pass first
      const upm = H / 1.78, FOOT = 0.42 * upm
      const plans: ({ kick: string; from: Pt; to: Pt; lob: boolean; shot: boolean } | null)[] = trs.map(() => null)
      const aim = new Map<string, number>()
      if (real && k < scene.steps - 1) {
        let frR: ReturnType<typeof frameAt> | null = null, frA: ReturnType<typeof frameAt> | null = null
        const posIn = (f2: ReturnType<typeof frameAt>, id: string) => f2.players.find((x) => x.p.id === id)?.at
        trs.forEach((tr, ti) => {
          const b0 = tr[k], b1 = tr[k + 1]
          if (typeof b0 !== 'string' || b0 === b1 || b1 === 0) return
          frR ??= frameAt(scene, k + 0.1, flow)
          frA ??= frameAt(scene, k + 0.999, flow)
          const kp = posIn(frR, b0)
          const rp: Pt | undefined = typeof b1 === 'string' ? posIn(frA, b1) : [b1[0], b1[1]]
          if (!kp || !rp) return
          const ux = rp[0] - kp[0], uz = rp[1] - kp[1], ul = Math.hypot(ux, uz) || 1
          const from: Pt = [kp[0] + (ux / ul) * FOOT, kp[1] + (uz / ul) * FOOT]
          const to: Pt = typeof b1 === 'string' ? [rp[0] - (ux / ul) * FOOT, rp[1] - (uz / ul) * FOOT] : rp
          plans[ti] = { kick: b0, from, to, lob: isLob(b1), shot: isShot(b1) }
          if (raw < 0.3) aim.set(b0, Math.atan2(ux, uz))
          // the receiver turns to meet the ball
          if (typeof b1 === 'string' && raw > 0.1) aim.set(b1, Math.atan2(-ux, -uz))
        })
      }
      fr.players.forEach(({ p, at }, i) => {
        const f = figs[i]
        const x = at[0] - 100, z = at[1] - 55
        let sp = 0, stepLen = 0, dir: Dir = 'f'
        const turn = (want: number, rate: number) => {
          let diff = want - f.yaw
          diff = Math.atan2(Math.sin(diff), Math.cos(diff))
          f.yaw += diff * Math.min(1, dt * rate)
        }
        const near = ballsNow.length ? ballsNow.reduce((m, q) => (Math.hypot(q.at[0] - at[0], q.at[1] - at[1]) < Math.hypot(m.at[0] - at[0], m.at[1] - at[1]) ? q : m)) : null
        const bdx = near ? near.at[0] - at[0] : 0, bdz = near ? near.at[1] - at[1] : 0, bd = Math.hypot(bdx, bdz)
        if (f.last) {
          const dx = at[0] - f.last[0], dz = at[1] - f.last[1], d = Math.hypot(dx, dz)
          sp = dt > 0 ? d / dt : 0
          // one stride (two steps) ≈ 2.6 m of the figure's size
          stepLen = (d / (H * 1.45)) * Math.PI * 2
          if (d > 0.02) {
            const want = Math.atan2(dx, dz)
            // a jogging player away from the ball keeps watching it: he backs off or shuffles sideways
            const mps = sp / (H / 1.78)
            const off = near && bd > 4 && bd < 70 ? Math.abs(Math.atan2(Math.sin(want - Math.atan2(bdx, bdz)), Math.cos(want - Math.atan2(bdx, bdz)))) : 0
            if (real && !carry.has(p.id) && mps < 3.4 && off > 1.1) {
              turn(Math.atan2(bdx, bdz), 6)
              const fwd = dx * Math.sin(f.yaw) + dz * Math.cos(f.yaw), left = dx * Math.cos(f.yaw) - dz * Math.sin(f.yaw)
              dir = Math.abs(fwd) >= Math.abs(left) ? (fwd >= 0 ? 'f' : 'b') : left > 0 ? 'l' : 'r'
            } else turn(want, 9)
          }
        }
        // standing players turn to watch the ball
        if (sp < 1.5 && near && bd > 3) turn(Math.atan2(bdx, bdz), 3)
        const a = aim.get(p.id)
        if (a !== undefined) { turn(a, 14); dir = 'f' }
        f.last = at
        f.root.position.set(x, 0, z)
        f.root.rotation.y = f.yaw
        if (real && rig) {
          const pl = real[i]
          pl.root.position.set(x, 0, z)
          pl.root.rotation.y = f.yaw
          const sh = shots.get(p.id)
          // a first touch on the run would look like a stop: only standing receivers play it
          posePlayer(pl, rig, H / 1.78, sp, dir, carry.has(p.id) && sp > 2, dt, sh && (sh.c !== 'receive' || sp < 6) ? sh : undefined)
        } else pose(f, p.t === 'c' ? sp * 0.6 : sp, dt, kick.get(p.id) ?? 0, stepLen)
      })
      // where each ball is: real players → at their feet / along the planned pass; simple figures → the 2D engine
      const pos3: ({ at: Pt; h: number } | null)[] = real && rig
        ? trs.map((tr, ti) => {
            const holderAt = (id: string, extra = 0): Pt | null => {
              const i = idx.get(id)
              if (i === undefined) return null
              const f = figs[i], pl = real![i], at = fr.players[i].at
              // ahead of the right foot; while dribbling the ball runs out a little after each touch
              const drib = pl.act.dribble.getEffectiveWeight() > 0.3
              const ph = drib ? (pl.act.dribble.time / rig!.clips.dribble.duration * 2) % 1 : 0
              const d = FOOT * (drib ? 1.05 + 0.6 * ph : 0.85) + extra
              return [at[0] + Math.sin(f.yaw) * d - Math.cos(f.yaw) * 0.12 * upm, at[1] + Math.cos(f.yaw) * d + Math.sin(f.yaw) * 0.12 * upm]
            }
            const b0 = tr[Math.min(k, scene.steps - 1)]
            const pl = plans[ti]
            if (pl) {
              if (raw < 0.1) { const q = holderAt(pl.kick); return q ? { at: q, h: 0 } : null }
              const g = Math.min(1, (raw - 0.1) / 0.75)
              const gg = pl.lob ? g : 1 - (1 - g) ** (pl.shot ? 1.25 : 1.7)
              const at: Pt = [pl.from[0] + (pl.to[0] - pl.from[0]) * gg, pl.from[1] + (pl.to[1] - pl.from[1]) * gg]
              const L = Math.hypot(pl.to[0] - pl.from[0], pl.to[1] - pl.from[1])
              return { at, h: pl.lob ? 4 * g * (1 - g) * Math.min(18, L * 0.3) : 0 }
            }
            if (typeof b0 === 'string' && (k >= scene.steps - 1 || tr[k + 1] === b0)) { const q = holderAt(b0); return q ? { at: q, h: 0 } : null }
            const e = fr.balls3[ti]
            return e ?? null
          })
        : ballsNow
      while (balls.length < pos3.length) balls.push(ballMesh())
      balls.forEach((m, i) => {
        const b = pos3[i]
        m.visible = !!b
        if (!b) return
        const nx = b.at[0] - 100, nz = b.at[1] - 55
        const dx = nx - m.position.x, dz = nz - m.position.z, d = Math.hypot(dx, dz)
        // roll: turn about the axis across the direction of travel
        if (d > 0.001 && d < 20) m.rotateOnWorldAxis(new THREE.Vector3(dz / d, 0, -dx / d), d / ballR)
        m.position.set(nx, ballR + b.h, nz)
      })
      renderer.render(world, camera)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      gone = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      controls.dispose()
      world.traverse((o) => {
        const m = o as THREE.Mesh
        if (m.geometry && !Object.values(GEO).includes(m.geometry as never)) m.geometry.dispose()
        const mm = m.material as THREE.Material | THREE.Material[] | undefined
        for (const x of Array.isArray(mm) ? mm : mm ? [mm] : []) { (x as THREE.MeshStandardMaterial).map?.dispose(); x.dispose() }
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [scene, flow])

  const ar = viewOf(scene)[1] / 110
  return (
    <>
      <div ref={host} className="pitch3d" style={{ aspectRatio: String(Math.max(1.35, Math.min(1.9, ar))), maxHeight }} aria-hidden="true" />
      <div ref={grassRef} hidden><GrassSvg scene={scene} /></div>
    </>
  )
}
