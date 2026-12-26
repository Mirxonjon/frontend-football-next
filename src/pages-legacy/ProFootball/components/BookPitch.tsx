import { memo, useId, type ReactNode } from 'react'
import { spread, GAP, arcCtl, bookSteps, frameAt, marks, posAt, smooth, tracks, ballAt, type BookScene, type PitchBg, type ConeColor, type Dir, type Item, type Mark, type Pt, type Team } from '../book/scene'

export const TEAM: Record<Team, { fill: string; stroke: string; text: string }> = {
  r: { fill: '#D9342B', stroke: '#fff', text: '#fff' },
  w: { fill: '#FFFFFF', stroke: '#1C2A22', text: '#1C2A22' },
  b: { fill: '#2F63C4', stroke: '#fff', text: '#fff' },
  y: { fill: '#F4C51C', stroke: '#1C2A22', text: '#1C2A22' },
  k: { fill: '#7E4FB3', stroke: '#fff', text: '#fff' },
  c: { fill: '#1C2A22', stroke: '#fff', text: '#fff' },
  g: { fill: '#9AA4A0', stroke: '#fff', text: '#fff' },
  o: { fill: '#F08A24', stroke: '#fff', text: '#fff' },
}
const CONE: Record<ConeColor, string> = { o: '#F28A30', y: '#F6D83A', r: '#E3463B', b: '#3D7FE6', w: '#FFFFFF' }
/** The books' line keys. EPYSA: run = red solid, dribble = black wavy, pass = white dashed, shot = dotted. */
export const LINE = { run: '#FF4A3D', drib: '#0E1C15', pass: '#FFFFFF', shot: '#0E1C15', lob: '#FFFFFF' } as const
type Kind = keyof typeof LINE
interface Style { stroke: string; dash?: string; width: number; marker: 'r' | 'k' | 'w' }
const EPYSA_STYLE: Record<Kind, Style> = {
  run: { stroke: LINE.run, width: 1, marker: 'r' },
  drib: { stroke: LINE.drib, width: 1, marker: 'k' },
  pass: { stroke: LINE.pass, dash: '2.6 1.8', width: 0.95, marker: 'w' },
  shot: { stroke: LINE.shot, dash: '0.1 2', width: 1.15, marker: 'k' },
  lob: { stroke: LINE.lob, width: 1, marker: 'w' },
}
/** FIFA manuals: run without the ball = dashed, with the ball = wavy, ball = solid line. */
const FIFA_STYLE: Record<Kind, Style> = {
  run: { stroke: '#0E1C15', dash: '2.4 1.6', width: 0.9, marker: 'k' },
  drib: { stroke: '#0E1C15', width: 1, marker: 'k' },
  pass: { stroke: '#0E1C15', width: 1, marker: 'k' },
  shot: { stroke: '#0E1C15', width: 1.3, marker: 'k' },
  lob: { stroke: '#0E1C15', width: 1, marker: 'k' },
}
/** Every drill uses the same clean "pro" line key (as in the Phase of Play pictures), whatever the source book drew. */
export const styleOf = (_scene: BookScene) => FIFA_STYLE
void EPYSA_STYLE

/** A football: white ball with a black centre panel and five edge panels, a seam ring and a soft shadow. */
export function soccerBall(x: number, y: number, r: number, k: string, shadow = true): ReactNode {
  const P = (a: number, d: number): string => { const t = (a * Math.PI) / 180; return (x + Math.cos(t) * d).toFixed(2) + ' ' + (y + Math.sin(t) * d).toFixed(2) }
  const centre = Array.from({ length: 5 }, (_, i) => P(-90 + i * 72, r * 0.33))
  const patches = Array.from({ length: 5 }, (_, i) => {
    const a = -54 + i * 72 // opposite each edge of the centre panel
    return `M${P(a - 11, r * 0.74)}L${P(a - 19, r)}A${r} ${r} 0 0 1 ${P(a + 19, r)}L${P(a + 11, r * 0.74)}Z`
  })
  const seams = Array.from({ length: 5 }, (_, i) => `M${P(-90 + i * 72, r * 0.33)}L${P(-90 + i * 72, r * 0.7)}`)
  return (
    <g key={k}>
      {shadow && <ellipse cx={x + r * 0.25} cy={y + r * 0.95} rx={r * 0.95} ry={r * 0.32} fill="rgba(0,0,0,.28)" />}
      <circle cx={x} cy={y} r={r} fill="#FCFCFC" />
      <path d={seams.join('')} stroke="#9AA3A0" strokeWidth={r * 0.07} />
      <path d={'M' + centre.join('L') + 'Z'} fill="#1B1F1D" />
      <path d={patches.join('')} fill="#1B1F1D" />
      <path d={`M${P(200, r * 0.97)}A${r * 0.97} ${r * 0.97} 0 0 0 ${P(20, r * 0.97)}`} fill="none" stroke="rgba(0,0,0,.10)" strokeWidth={r * 0.26} />
      <circle cx={x} cy={y} r={r} fill="none" stroke="#3A423E" strokeWidth={r * 0.07} />
      <ellipse cx={x - r * 0.38} cy={y - r * 0.42} rx={r * 0.26} ry={r * 0.16} fill="rgba(255,255,255,.85)" transform={`rotate(-35 ${x - r * 0.38} ${y - r * 0.42})`} />
    </g>
  )
}

const cone = (x: number, y: number, c: ConeColor = 'o', k: string) => (
  <g key={k}>
    <ellipse cx={x + 0.4} cy={y + 2.3} rx={3.3} ry={1} fill="rgba(0,0,0,.25)" />
    <path d={`M${x - 3.1} ${y + 2.4}H${x + 3.1}L${x + 2.6} ${y + 1.5}H${x - 2.6}Z`} fill={CONE[c]} stroke="rgba(0,0,0,.35)" strokeWidth={0.3} />
    <path d={`M${x - 2.3} ${y + 1.6}L${x - 0.45} ${y - 3.4}H${x + 0.45}L${x + 2.3} ${y + 1.6}Z`} fill={CONE[c]} stroke="rgba(0,0,0,.35)" strokeWidth={0.3} />
    <path d={`M${x - 1.45} ${y - 0.7}L${x - 0.95} ${y - 2}H${x + 0.95}L${x + 1.45} ${y - 0.7}Z`} fill={c === 'w' ? '#E3463B' : '#fff'} opacity={0.92} />
    <path d={`M${x + 0.2} ${y - 3.3}L${x + 2.1} ${y + 1.5}H${x + 1}Z`} fill="rgba(0,0,0,.14)" />
  </g>
)

function goalShape(x: number, y: number, dir: Dir, w: number, k: string, net: string, mini = false) {
  const d = mini ? 3 : 4.5
  const horiz = dir === 'u' || dir === 'd'
  const gw = horiz ? w : d, gh = horiz ? d : w
  const gx = horiz ? x - w / 2 : dir === 'r' ? x - d : x
  const gy = horiz ? (dir === 'd' ? y - d : y) : y - w / 2
  return (
    <g key={k}>
      <rect x={gx + 0.6} y={gy + 0.6} width={gw} height={gh} fill="rgba(0,0,0,.22)" />
      <rect x={gx} y={gy} width={gw} height={gh} fill={`url(#${net})`} style={{ stroke: 'var(--pl, #fff)' }} strokeOpacity={0.85} strokeWidth={mini ? 0.45 : 0.55} />
      {/* crossbar and posts along the goal mouth */}
      <path d={dir === 'r' ? `M${x} ${gy}V${gy + gh}` : dir === 'l' ? `M${x} ${gy}V${gy + gh}` : `M${gx} ${y}H${gx + gw}`} style={{ stroke: mini ? '#E3463B' : 'var(--pl, #fff)' }} strokeWidth={mini ? 1.1 : 1.4} strokeLinecap="round" />
    </g>
  )
}

const MARK_COL: Record<string, string> = { k: '#0E1C15', w: '#FFFFFF', r: '#FF4A3D', b: '#3D7FE6', y: '#F6D83A' }
/** A line the coach drew on the board: solid, dashed, wavy or curved, ending in an arrow, a cross or a stop bar. */
function markLine(it: Extract<Item, ['mark', ...unknown[]]>, k: string): ReactNode {
  const [, x1, y1, x2, y2, st] = it
  const type = st[0] ?? 's', endKind = st[1] ?? 'a', col = MARK_COL[st[2] ?? 'w'] ?? '#fff', w = [0.6, 0.9, 1.3, 1.8][Number(st[3] ?? 2) - 1] ?? 0.9
  const a: Pt = [x1, y1], b: Pt = [x2, y2]
  const len = Math.hypot(x2 - x1, y2 - y1) || 1
  const ux = (x2 - x1) / len, uy = (y2 - y1) / len
  let pts: Pt[]
  if (type === 'w') pts = wavy([a, b])
  else if (type === 'c' || type === 'e') { const c = arcCtl(a, b); pts = Array.from({ length: 25 }, (_, i) => { const t = i / 24, u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]] as Pt }) }
  else pts = [a, b]
  // direction at the end (curves end at an angle)
  const p0 = pts[Math.max(0, pts.length - 3)], ex = b[0] - p0[0], ey = b[1] - p0[1], el = Math.hypot(ex, ey) || 1
  const dx = type === 's' || type === 'd' || type === 'w' ? ux : ex / el, dy = type === 's' || type === 'd' || type === 'w' ? uy : ey / el
  const h = 2.2 + w * 1.2
  const dash = type === 'd' || type === 'e' ? `${2.4 + w} ${1.6 + w * 0.6}` : undefined
  const tip = endKind === 'a' ? <path d={`M${b[0]} ${b[1]}L${b[0] - dx * h - dy * h * 0.55} ${b[1] - dy * h + dx * h * 0.55}L${b[0] - dx * h + dy * h * 0.55} ${b[1] - dy * h - dx * h * 0.55}Z`} fill={col} />
    : endKind === 'x' ? <path d={`M${b[0] - h * 0.6} ${b[1] - h * 0.6}L${b[0] + h * 0.6} ${b[1] + h * 0.6}M${b[0] - h * 0.6} ${b[1] + h * 0.6}L${b[0] + h * 0.6} ${b[1] - h * 0.6}`} stroke={col} strokeWidth={w * 1.1} strokeLinecap="round" />
    : endKind === 'b' ? <path d={`M${b[0] - dy * h * 0.8} ${b[1] + dx * h * 0.8}L${b[0] + dy * h * 0.8} ${b[1] - dx * h * 0.8}`} stroke={col} strokeWidth={w * 1.2} strokeLinecap="round" />
    : null
  // the line stops short of an arrowhead so its end stays sharp
  const body = endKind === 'a' ? trim(pts, h * 0.7) : pts
  return <g key={k}><path d={toD(body)} fill="none" stroke={col} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" strokeLinejoin="round" />{tip}</g>
}

/** Equipment the coach can make bigger or smaller on the board. */
export const SCALABLE = new Set(['cone', 'disc', 'dummy', 'pole', 'hurdle', 'barrier', 'arc', 'ladder', 'hoop', 'bib', 'mini', 'goal', 'flag', 'ball', 'text', 'traffic'])
const anchorOf = (it: Item): Pt => (it[0] === 'ladder' ? [((it[1] as number) + (it[3] as number)) / 2, ((it[2] as number) + (it[4] as number)) / 2] : [it[1] as number, it[2] as number])
/** A field item drawn at its size (scaled around its own position). */
export function fieldItem(it: Item, i: number, net: string, size = 1): ReactNode {
  if (size === 1 || !SCALABLE.has(it[0])) return item(it, i, net)
  const [x, y] = anchorOf(it)
  return <g key={'s' + i} transform={`translate(${x} ${y}) scale(${size}) translate(${-x} ${-y})`}>{item(it, i, net)}</g>
}

export function item(it: Item, i: number, net: string): ReactNode {
  const k = 'i' + i
  switch (it[0]) {
    case 'area': {
      const [, x, y, w, h, cc] = it
      const out: ReactNode[] = [<rect key={k} x={x} y={y} width={w} height={h} fill="none" stroke="#fff" strokeOpacity={0.85} strokeWidth={0.8} />]
      if (cc) {
        const col = (cc.length > 1 ? cc[1] : 'o') as ConeColor
        const pts: Pt[] = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]
        if (cc[0] === 'm') pts.push([x + w / 2, y], [x + w / 2, y + h], [x, y + h / 2], [x + w, y + h / 2])
        pts.forEach(([a, b], j) => out.push(cone(a, b, col, k + 'c' + j)))
      }
      return <g key={k}>{out}</g>
    }
    case 'cone': return cone(it[1], it[2], it[3], k)
    case 'cones': { const [, c, xs] = it; const out: ReactNode[] = []; for (let j = 0; j + 1 < xs.length; j += 2) out.push(cone(xs[j], xs[j + 1], c, k + j)); return <g key={k}>{out}</g> }
    case 'goal': return goalShape(it[1], it[2], it[3], it[4] ?? 22, k, net)
    case 'mini': return goalShape(it[1], it[2], it[3], it[4] ?? 9, k, net, true)
    case 'line': return <line key={k} x1={it[1]} y1={it[2]} x2={it[3]} y2={it[4]} stroke="#fff" strokeOpacity={0.8} strokeWidth={0.8} strokeDasharray={it[5] ? '3 2' : undefined} />
    case 'zone': return <rect key={k} x={it[1]} y={it[2]} width={it[3]} height={it[4]} fill={it[5] ?? 'rgba(255,255,255,.13)'} stroke="#fff" strokeOpacity={0.6} strokeWidth={0.6} strokeDasharray="3 2" />
    case 'text':
      // a station letter or number sits on a small white plate, so it reads on grass and beside players
      if (it[3].length <= 2) {
        const w = 3.2 + it[3].length * 3.2
        return <g key={k} className="tplate" style={{ transformOrigin: `${it[1]}px ${it[2] - 2.2}px` }}><rect x={it[1] - w / 2} y={it[2] - 6} width={w} height={7.6} rx={1.4} fill="#fff" stroke="rgba(0,0,0,.25)" strokeWidth={0.4} /><text x={it[1]} y={it[2]} fill="#16231C" fontSize={6} fontWeight={800} textAnchor="middle">{it[3]}</text></g>
      }
      return <text key={k} x={it[1]} y={it[2]} fill="#fff" fontSize={6} fontWeight={700} textAnchor="middle" style={{ paintOrder: 'stroke', transformOrigin: `${it[1]}px ${it[2] - 2}px` }} stroke="rgba(0,0,0,.35)" strokeWidth={1.2}>{it[3]}</text>
    case 'circle': return <circle key={k} cx={it[1]} cy={it[2]} r={it[3]} fill="none" stroke="#fff" strokeOpacity={0.8} strokeWidth={0.8} />
    case 'pole': return <g key={k}><ellipse cx={it[1] + 0.3} cy={it[2] + 2.3} rx={2.1} ry={0.7} fill="rgba(0,0,0,.25)" /><ellipse cx={it[1]} cy={it[2] + 2} rx={1.8} ry={0.75} fill="#C62F27" /><line x1={it[1]} y1={it[2] + 2} x2={it[1]} y2={it[2] - 6.5} stroke="#E3463B" strokeWidth={1.1} strokeLinecap="round" /><line x1={it[1] - 0.25} y1={it[2] + 1.5} x2={it[1] - 0.25} y2={it[2] - 6} stroke="rgba(255,255,255,.55)" strokeWidth={0.3} /></g>
    case 'barrier': { const [, x, y] = it; return (
      <g key={k} strokeLinecap="round">
        <ellipse cx={x + 0.4} cy={y + 2} rx={5.4} ry={0.9} fill="rgba(0,0,0,.25)" />
        <path d={`M${x - 4.2} ${y + 1.8}H${x - 2.6}M${x + 2.6} ${y + 1.8}H${x + 4.2}`} stroke="#2E3833" strokeWidth={0.8} />
        <path d={`M${x - 3.4} ${y + 1.8}V${y - 2.4}M${x + 3.4} ${y + 1.8}V${y - 2.4}`} stroke="#5B6660" strokeWidth={0.75} />
        <rect x={x - 4.6} y={y - 3.3} width={9.2} height={1.8} rx={0.5} fill="#F6D83A" stroke="#A88A0E" strokeWidth={0.3} />
        <path d={`M${x - 1.6} ${y - 3.3}v1.8M${x + 1.6} ${y - 3.3}v1.8`} stroke="#E0453A" strokeWidth={0.9} strokeLinecap="butt" />
      </g>) }
    case 'hurdle': return it[3]
      ? <path key={k} d={`M${it[1]} ${it[2] - 4}V${it[2] + 4}`} stroke="#F6D83A" strokeWidth={1.8} strokeLinecap="round" />
      : <path key={k} d={`M${it[1] - 4} ${it[2]}H${it[1] + 4}`} stroke="#F6D83A" strokeWidth={1.8} strokeLinecap="round" />
    case 'ladder': {
      const [, x1, y1, x2, y2] = it
      const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 4))
      const horiz = Math.abs(x2 - x1) > Math.abs(y2 - y1)
      const out: ReactNode[] = []
      for (let j = 0; j <= n; j++) {
        const x = x1 + ((x2 - x1) * j) / n, y = y1 + ((y2 - y1) * j) / n
        out.push(horiz ? <line key={j} x1={x} y1={y - 3} x2={x} y2={y + 3} /> : <line key={j} x1={x - 3} y1={y} x2={x + 3} y2={y} />)
      }
      return <g key={k} stroke="#F6D83A" strokeWidth={0.8}>{out}<line x1={horiz ? x1 : x1 - 3} y1={horiz ? y1 - 3 : y1} x2={horiz ? x2 : x2 - 3} y2={horiz ? y2 - 3 : y2} /><line x1={horiz ? x1 : x1 + 3} y1={horiz ? y1 + 3 : y1} x2={horiz ? x2 : x2 + 3} y2={horiz ? y2 + 3 : y2} /></g>
    }
    case 'ball': return soccerBall(it[1], it[2], 2.6, k)
    case 'traffic': return (
      <g key={k} transform={`translate(${it[1]} ${it[2]})`}>
        <rect x={-3.2} y={-9} width={6.4} height={18} rx={1.6} fill="#1C2A22" stroke="#fff" strokeWidth={0.5} />
        <circle cy={-5} r={1.9} fill="#E3463B" /><circle cy={0} r={1.9} fill="#F6D83A" /><circle cy={5} r={1.9} fill="#3CCB6B" />
      </g>
    )
    case 'flag': return <g key={k}><ellipse cx={it[1] + 0.3} cy={it[2] + 3.2} rx={1.8} ry={0.6} fill="rgba(0,0,0,.25)" /><line x1={it[1]} y1={it[2] + 3} x2={it[1]} y2={it[2] - 6.5} stroke="#F2F2F2" strokeWidth={0.7} strokeLinecap="round" /><path d={`M${it[1]} ${it[2] - 6.5}q2.5 -0.8 5 0.6q-2.4 1 -5 2.4z`} fill="#E3463B" stroke="rgba(0,0,0,.25)" strokeWidth={0.2} /></g>
    case 'hoop': return <ellipse key={k} cx={it[1]} cy={it[2]} rx={3.8} ry={2.6} fill="none" stroke={it[3] ? CONE[it[3]] : '#1C2A22'} strokeWidth={0.9} />
    case 'disc': return <g key={k}><ellipse cx={it[1]} cy={it[2] + 0.6} rx={2.6} ry={1.3} fill={CONE[it[3] ?? 'y']} stroke="rgba(0,0,0,.35)" strokeWidth={0.35} /><ellipse cx={it[1]} cy={it[2] + 0.1} rx={1} ry={0.45} fill="rgba(0,0,0,.25)" /></g>
    case 'dummy': return (
      <g key={k} transform={`translate(${it[1]} ${it[2]})`} stroke="rgba(0,0,0,.4)" strokeWidth={0.35}>
        <circle cy={-6.2} r={1.5} fill="#F2C53D" />
        <path d="M-2.4 -4.4H2.4L2 1.2H-2Z" fill="#F2C53D" />
        <path d="M-1.6 1.2V4.6M1.6 1.2V4.6M-2.6 4.8H2.6" stroke="#5A4A12" strokeWidth={0.6} />
      </g>
    )
    case 'bib': return <rect key={k} x={it[1] - 2} y={it[2] - 2.6} width={4} height={5.2} rx={0.8} fill={CONE[it[3] ?? 'y']} stroke="rgba(0,0,0,.35)" strokeWidth={0.35} transform={`rotate(-12 ${it[1]} ${it[2]})`} />
    case 'arc': return <path key={k} d={`M${it[1] - 3.4} ${it[2] + 1.6}A3.4 3.6 0 0 1 ${it[1] + 3.4} ${it[2] + 1.6}`} fill="none" stroke="#F6D83A" strokeWidth={1} strokeLinecap="round" />
    case 'mark': return markLine(it, k)
    case 'pitch': {
      const s = { style: { stroke: 'var(--pl, #fff)' }, strokeOpacity: 0.92, strokeWidth: 0.75, fill: 'none' }
      const corners = (xs: number[]) => xs.map((cx) => [4, 106].map((cy) => <path key={cx + '-' + cy} d={`M${cx} ${cy + (cy < 50 ? 2 : -2)}A2 2 0 0 ${(cx < 100) === (cy < 50) ? 0 : 1} ${cx + (cx < 100 ? 2 : -2)} ${cy}`} />))
      const spot = (x: number, y: number, r = 0.75) => <circle cx={x} cy={y} r={r} style={{ fill: 'var(--pl, #fff)' }} stroke="none" />
      // Markings in FIFA sizes (105 x 68 m): the touchlines span y 4..106, so 1 m = 1.5 units across the pitch;
      // along it 1 m = sx units. Circles use one radius between the two scales so they stay round.
      /** one end of the pitch: goal line at x = g, the pitch running towards d (+1 to the right, -1 to the left) */
      const end = (g: number, d: number, sx: number, sy: number, r: number, cy = 55) => {
        const box = 16.5 * sx, ga = 5.5 * sx, ps = 11 * sx, bw = 20.16 * sy, gw = 9.16 * sy
        const bx = g + d * box, dy = Math.sqrt(Math.max(0, r * r - (box - ps) ** 2))
        return <>
          <path d={`M${g} ${cy - bw}H${bx}V${cy + bw}H${g}`} />
          <path d={`M${g} ${cy - gw}H${g + d * ga}V${cy + gw}H${g}`} />
          {spot(g + d * ps, cy)}
          {dy > 0 && <path d={`M${bx} ${cy - dy}A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${bx} ${cy + dy}`} />}
        </>
      }
      if (it[1] === 'full') {
        const sx = 192 / 105, r = 15
        return (
          <g key={k} {...s}>
            <rect x={4} y={4} width={192} height={102} /><line x1={100} y1={4} x2={100} y2={106} /><circle cx={100} cy={55} r={r} />
            {spot(100, 55, 1)}
            {end(4, 1, sx, 1.5, r)}{end(196, -1, sx, 1.5, r)}
            {corners([4, 196])}
          </g>
        )
      }
      if (it[1] === 'half' || it[1] === 'halfL') {
        // one half of the full pitch above; the board zooms onto it (see viewOf)
        const R = it[1] === 'half', sx = 192 / 105, r = 15, g = R ? 196 : 4, d = R ? -1 : 1
        return (
          <g key={k} {...s}>
            <path d={`M100 4H${g}V106H100Z`} />
            <path d={`M100 ${55 - r}A${r} ${r} 0 0 ${R ? 1 : 0} 100 ${55 + r}`} />{spot(100, 55, 1)}
            {end(g, d, sx, 1.5, r)}
            {corners([g])}
          </g>
        )
      }
      if (it[1] === 'halfT') {
        // half pitch lying across, goal at the top: one scale both ways (52.5 m from y 4 to 106)
        const m = 102 / 52.5, x0 = 100 - 34 * m, x1 = 100 + 34 * m, r = 9.15 * m
        const box = 16.5 * m, bw = 20.16 * m, ga = 5.5 * m, gw = 9.16 * m, ps = 11 * m, dx = Math.sqrt(r * r - (box - ps) ** 2)
        return (
          <g key={k} {...s}>
            <rect x={x0} y={4} width={x1 - x0} height={102} />
            <path d={`M${100 - r} 106A${r} ${r} 0 0 1 ${100 + r} 106`} />{spot(100, 106, 1)}
            <path d={`M${100 - bw} 4V${4 + box}H${100 + bw}V4`} />
            <path d={`M${100 - gw} 4V${4 + ga}H${100 + gw}V4`} />
            {spot(100, 4 + ps)}
            <path d={`M${100 - dx} ${4 + box}A${r} ${r} 0 0 0 ${100 + dx} ${4 + box}`} />
            <path d={`M${x0} 6A2 2 0 0 0 ${x0 + 2} 4`} /><path d={`M${x1 - 2} 4A2 2 0 0 0 ${x1} 6`} />
          </g>
        )
      }
      if (it[1] === 'box') {
        // close-up of the penalty area: one scale both ways, the touchlines are off the picture
        const sc = 2.3, r = 9.15 * sc, hx = 196 - 52.5 * sc
        return (
          <g key={k} {...s}>
            <line x1={196} y1={4} x2={196} y2={106} />
            {end(196, -1, sc, sc, r)}
            <line x1={hx} y1={4} x2={hx} y2={106} /><circle cx={hx} cy={55} r={r} />{spot(hx, 55, 1)}
          </g>
        )
      }
      if (it[1] === 'mid') {
        // middle third (35 m) of the pitch, open at both ends
        const sx = 2.4, r = 16
        return (
          <g key={k} {...s}>
            <line x1={4} y1={4} x2={196} y2={4} /><line x1={4} y1={106} x2={196} y2={106} />
            <line x1={100} y1={4} x2={100} y2={106} /><circle cx={100} cy={55} r={r} />{spot(100, 55, 1)}
            {[100 - 17.5 * sx, 100 + 17.5 * sx].map((x) => <line key={x} x1={x} y1={4} x2={x} y2={106} strokeDasharray="3 2.4" strokeOpacity={0.55} />)}
          </g>
        )
      }
      if (it[1] === 'futsal' || it[1] === 'mini7' || it[1] === 'mini8') {
        // small pitches drawn over the whole picture: futsal 40 x 20 m, 7 v 7 55 x 36 m, 8 v 8 64 x 45 m
        const [L, W] = it[1] === 'futsal' ? [40, 20] : it[1] === 'mini7' ? [55, 36] : [64, 45]
        const sx = 192 / L, sy = 102 / W, r = (it[1] === 'futsal' ? 3 : it[1] === 'mini7' ? 6 : 7) * (sx + sy) / 2
        const ends = [[4, 1], [196, -1]] as const
        return (
          <g key={k} {...s}>
            <rect x={4} y={4} width={192} height={102} /><line x1={100} y1={4} x2={100} y2={106} /><circle cx={100} cy={55} r={r} />{spot(100, 55, 1)}
            {it[1] === 'futsal'
              // the 6 m area: quarter circles around each post joined by a straight line; spots at 6 and 10 m
              ? ends.map(([g, d]) => <g key={g}>
                  <path d={`M${g} ${55 - 7.5 * sy}A${6 * sx} ${6 * sy} 0 0 ${d > 0 ? 1 : 0} ${g + d * 6 * sx} ${55 - 1.5 * sy}V${55 + 1.5 * sy}A${6 * sx} ${6 * sy} 0 0 ${d > 0 ? 1 : 0} ${g} ${55 + 7.5 * sy}`} />
                  {spot(g + d * 6 * sx, 55)}{spot(g + d * 10 * sx, 55)}
                </g>)
              // children's pitches: a penalty box, a goal area and a spot, without the arc
              : ends.map(([g, d]) => {
                  const [bd, bw, gd, gw, ps] = it[1] === 'mini7' ? [12, 26, 4, 12, 8] : [13, 30, 5, 14, 9]
                  return <g key={g}>
                    <path d={`M${g} ${55 - bw / 2 * sy}H${g + d * bd * sx}V${55 + bw / 2 * sy}H${g}`} />
                    <path d={`M${g} ${55 - gw / 2 * sy}H${g + d * gd * sx}V${55 + gw / 2 * sy}H${g}`} />
                    {spot(g + d * ps * sx, 55)}
                  </g>
                })}
            {corners([4, 196])}
          </g>
        )
      }
      if (it[1] === 'grid') return (
        <g key={k} {...s}>
          <rect x={20} y={10} width={160} height={90} />
          {[60, 100, 140].map((x) => <line key={'x' + x} x1={x} y1={10} x2={x} y2={100} strokeDasharray="2.4 2" strokeOpacity={0.6} />)}
          {[40, 70].map((y) => <line key={'y' + y} x1={20} y1={y} x2={180} y2={y} strokeDasharray="2.4 2" strokeOpacity={0.6} />)}
        </g>
      )
      const r = it[1] === 'right'
      return (
        <g key={k} {...s}>
          <rect x={4} y={4} width={192} height={102} />
          {r ? <><path d="M4 42 A13 13 0 0 1 4 68" /><rect x={150} y={22} width={46} height={66} /><rect x={180} y={39} width={16} height={32} /><path d="M150 44 A15 15 0 0 0 150 66" /></>
            : <><path d="M196 42 A13 13 0 0 0 196 68" /><rect x={4} y={22} width={46} height={66} /><rect x={4} y={39} width={16} height={32} /><path d="M50 44 A15 15 0 0 1 50 66" /></>}
          {r ? spot(166, 55, 0.9) : spot(34, 55, 0.9)}
          {r ? spot(4, 55, 0.9) : spot(196, 55, 0.9)}
          {corners(r ? [196] : [4])}
        </g>
      )
    }
  }
}

/** Douglas–Peucker: keep only the corners of a path, so a run reads as a few clean strokes instead of a scribble. */
function tidy(pts: Pt[], tol = 3.2): Pt[] {
  if (pts.length < 3) return pts
  const [a, b] = [pts[0], pts[pts.length - 1]]
  const L = Math.hypot(b[0] - a[0], b[1] - a[1])
  let best = -1, at = 0
  for (let i = 1; i < pts.length - 1; i++) {
    const q = pts[i]
    const d = L < 0.01 ? Math.hypot(q[0] - a[0], q[1] - a[1]) : Math.abs((b[0] - a[0]) * (a[1] - q[1]) - (a[0] - q[0]) * (b[1] - a[1])) / L
    if (d > best) { best = d; at = i }
  }
  if (best <= tol) return [a, b]
  return [...tidy(pts.slice(0, at + 1), tol).slice(0, -1), ...tidy(pts.slice(at), tol)]
}

const toD = (pts: Pt[]) => 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')

/** A wavy line along a path (the book's "dribbling" arrow). */
function wavy(pts: Pt[]): Pt[] {
  const d = smooth(pts, 14)
  const out: Pt[] = []
  let s = 0
  const total = d.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - d[i][0], p[1] - d[i][1]), 0)
  for (let i = 0; i < d.length; i++) {
    if (i) s += Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1])
    const a = d[Math.max(0, i - 1)], b = d[Math.min(d.length - 1, i + 1)]
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len
    const tail = total - s < 4 ? (total - s) / 4 : 1 // straight end so the arrowhead points right
    const w = Math.sin(s * 0.85) * 0.95 * tail
    out.push([d[i][0] + nx * w, d[i][1] + ny * w])
  }
  return out
}

/** Shorten a polyline at the end so the arrowhead does not cover the player. */
function trim(pts: Pt[], by: number): Pt[] {
  const out = [...pts]
  let left = by
  while (out.length > 2) {
    const a = out[out.length - 2], b = out[out.length - 1]
    const d = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (d > left) { out[out.length - 1] = [b[0] - ((b[0] - a[0]) * left) / d, b[1] - ((b[1] - a[1]) * left) / d]; return out }
    out.pop(); left -= d
  }
  const [a, b] = out
  const d = Math.hypot(b[0] - a[0], b[1] - a[1])
  if (d > left + 1) out[1] = [b[0] - ((b[0] - a[0]) * left) / d, b[1] - ((b[1] - a[1]) * left) / d]
  return out
}

/** a name short enough to sit under a player: the surname, or the first word, cut at 12 letters */
export const shortName = (n: string) => { const w = n.trim().split(/\s+/); const s = w.length > 1 ? w[w.length - 1] : w[0]; return s.length > 12 ? s.slice(0, 11) + '…' : s }

export function playerDot(t: Team, at: Pt, l: string | undefined, k: string, size = 1, name?: string) {
  const c = TEAM[t]
  return (
    <g key={k} transform={`translate(${at[0].toFixed(2)} ${at[1].toFixed(2)})${size !== 1 ? ` scale(${size})` : ''}`}>
      <circle r={4.4} fill={c.fill} stroke={c.stroke} strokeWidth={1.1} />
      {l && <text y={1.9} fontSize={5} fontWeight={800} fill={c.text} textAnchor="middle">{l}</text>}
      {name && <text className="pname" y={9} fontSize={3.4} fontWeight={700} fill="#fff" textAnchor="middle" stroke="rgba(0,0,0,.55)" strokeWidth={0.9} style={{ paintOrder: 'stroke' }}>{shortName(name)}</text>}
    </g>
  )
}
export const ballDot = (at: Pt, k: string, size = 1) => soccerBall(at[0], at[1], 2.6 * size, k)

/** Visible part of the 200 x 110 drawing, as [x, width]: a half pitch shows only its half. */
export type View = [number, number]
const FULL_VIEW: View = [0, 200]
export function viewOf(sc: { field: Item[] }): View {
  const k = sc.field.find((it) => it[0] === 'pitch')?.[1]
  return k === 'half' ? [96, 104] : k === 'halfL' ? [0, 104] : k === 'halfT' ? [30, 140] : FULL_VIEW
}

/** Ink of the white board; inkForWhite turns white lines dark in markup drawn outside the page (pictures, videos), where the CSS rule does not reach. */
export const WHITE_INK = '#3A4A40'
export const inkForWhite = (svg: string) => svg.replace(/stroke="(#fff|white)"/g, `stroke="${WHITE_INK}"`)

/** Pitch frame with grass and the defs shared by both views. */
/** `rot`: the pitch stands upright (a phone held upright); its left goal is at the bottom and texts stay level. */
export function Frame({ id, children, maxHeight, svg, view = FULL_VIEW, rot, bg }: { id: string; children: ReactNode; maxHeight?: number; svg?: React.SVGProps<SVGSVGElement> & { ref?: React.Ref<SVGSVGElement> }; view?: View; rot?: boolean; /** look of the ground */ bg?: PitchBg }) {
  const white = bg === 'white'
  // --pl: colour of the pitch markings and goal frames (dark on the white board)
  const style = { maxHeight, '--ar': rot ? 110 / view[1] : view[1] / 110, ...(white ? { '--pl': WHITE_INK } : {}), ...svg?.style } as React.CSSProperties
  return (
    <svg viewBox={rot ? `0 ${-(view[0] + view[1])} 110 ${view[1]}` : `${view[0]} 0 ${view[1]} 110`} role="img" aria-hidden="true" {...svg} className={(svg?.className ?? 'pitch') + (white ? ' pitch-white' : '')} style={style}>
      <defs>
        <marker id={id + 'w'} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#fff" /></marker>
        <marker id={id + 'r'} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto"><path d="M0 0L10 5L0 10Z" fill={LINE.run} /></marker>
        <marker id={id + 'k'} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto"><path d="M0 0L10 5L0 10Z" fill={LINE.drib} /></marker>
        <pattern id={id + "net"} width="1.6" height="1.6" patternUnits="userSpaceOnUse"><rect width="1.6" height="1.6" fill="rgba(255,255,255,.25)" /><path d="M0 0L1.6 1.6M1.6 0L0 1.6" stroke="rgba(255,255,255,.55)" strokeWidth={0.25} /></pattern>
        <radialGradient id={id + 'lt'} cx="50%" cy="45%" r="75%"><stop offset="0" stopColor="#fff" stopOpacity="0.10" /><stop offset="0.65" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.16" /></radialGradient>
        <pattern id={id + 'gr'} width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="none" /><path d="M0.5 1h0.4M2.6 3.1h0.4M3.2 0.6h0.3M1.4 2.7h0.3" stroke="rgba(255,255,255,.07)" strokeWidth={0.35} /><path d="M1.8 0.4h0.3M0.3 3.4h0.4M3 2h0.3" stroke="rgba(0,0,0,.07)" strokeWidth={0.35} /></pattern>
      </defs>
      <g className={rot ? 'rot' : undefined} transform={rot ? 'rotate(-90)' : undefined}>
      {white ? <rect width="200" height="110" fill="#F7F8F4" /> : <>
        <rect width="200" height="110" fill={bg === 'plain' ? '#63A040' : '#5F9B3C'} />
        {bg !== 'plain' && Array.from({ length: 9 }, (_, i) => <rect key={i} x={4 + i * 21.33} width={10.67} height={110} fill="#6CA847" />)}
        <rect width="200" height="110" fill={`url(#${id}gr)`} />
        <rect width="200" height="110" fill={`url(#${id}lt)`} />
      </>}
      {children}
      </g>
    </svg>
  )
}


/** Arrows of a drawing (runs, dribbles, passes, shots, lofted balls) in the book's line style. */
export function MarkPaths({ scene, ms, id, opacity = 1 }: { scene: BookScene; ms: Mark[]; id: string; opacity?: number }) {
  const st = styleOf(scene)
  return (
    <g opacity={opacity}>
      {ms.map((m, i) => {
        if (m.kind === 'lob') {
          const [a, b] = m.pts, c = arcCtl(a, b)
          const e = trim([c, b], 2.5)[1]
          return <path key={'m' + i} d={`M${a[0]} ${a[1]}Q${c[0]} ${c[1]} ${e[0]} ${e[1]}`} fill="none" stroke={st.lob.stroke} strokeWidth={st.lob.width} markerEnd={`url(#${id}${st.lob.marker})`} strokeLinecap="round" />
        }
        const pts = m.kind === 'drib' ? wavy(trim(tidy(m.pts, 5), 3.5)) : m.kind === 'run' ? smooth(trim(tidy(m.pts), 4.5)) : trim(m.pts, m.kind === 'shot' ? 1 : 2.5)
        const y = st[m.kind]
        return <path key={'m' + i} d={toD(pts)} fill="none" stroke={y.stroke} strokeWidth={y.width} strokeDasharray={y.dash} markerEnd={`url(#${id}${y.marker})`} strokeLinecap="round" strokeLinejoin="round" />
      })}
    </g>
  )
}

const spreadAt = (scene: BookScene, k: number) => { const l = scene.players.map((p) => ({ p, at: posAt(scene, p, k) })); spread(l, GAP * (scene.ps ?? 1)); return l }

const pathLen = (pts: Pt[]) => pts.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0)
/** The drawing keeps the moves that matter: small shuffles of players who only hold their place are left out. */
const drawn = (ms: Mark[]) => {
  const out = ms.filter((m) => m.kind !== 'run' || pathLen(m.pts) >= 7)
  // a drill of short runs only (no ball moves, no long runs): the short runs are the drill, keep them
  return out.length ? out : ms
}

/**
 * Arrows of the drawing: as many of the book's steps as fit in a tidy picture (at most MAX_ARROWS arrows).
 * A busy first step keeps the ball's path and the longest runs. The animation still plays every step.
 */
const MAX_ARROWS = 9
function staticMarks(scene: BookScene): Mark[] {
  const n = bookSteps(scene) - 1
  // a coach's own drawing from the tactics board shows everything he drew
  if (scene.book === undefined) return marks(scene, 0, n)
  for (let to = n; to >= 1; to--) {
    const ms = drawn(marks(scene, 0, to))
    if (ms.length <= MAX_ARROWS) return ms
    if (to === 1) {
      const ball = ms.filter((m) => m.kind !== 'run')
      const runs = ms.filter((m) => m.kind === 'run').sort((a, b) => pathLen(b.pts) - pathLen(a.pts))
      return [...ball.slice(0, MAX_ARROWS), ...runs.slice(0, Math.max(0, MAX_ARROWS - ball.length))]
    }
  }
  return []
}

/** The drill as in the book: start positions and every movement as arrows. */
export function BookStatic({ scene, maxHeight }: { scene: BookScene; maxHeight?: number }) {
  const id = 'bk' + useId().replace(/:/g, '')
  const trs = tracks(scene)
  // balls at the start; a ball that only comes later shows where it enters
  const start = trs.map((t) => ballAt(scene, t, 0) ?? (() => { const k = t.findIndex((b) => b !== 0); return k >= 0 ? ballAt(scene, t, k) : null })()).filter(Boolean) as Pt[]
  return (
    <Frame id={id} maxHeight={maxHeight} view={viewOf(scene)} bg={scene.bg}>
      {scene.field.map((it, i) => fieldItem(it, i, id + 'net', scene.fs?.[i]))}
      <MarkPaths scene={scene} ms={staticMarks(scene)} id={id} />
      {spreadAt(scene, 0).map(({ p, at }) => playerDot(p.t, at, p.l, 'p' + p.id, scene.ps, p.n))}
      {start.map((b, i) => ballDot(b, 'b' + i, scene.bs))}
    </Frame>
  )
}

/**
 * One moment of the drill while it plays.
 * step: the step whose arrows are drawn ahead of / during the movement (shown at stepOpacity);
 * the steps before it stay as faint traces, so the coach sees what has happened so far.
 */
/** The pitch and its equipment do not move: drawn once, not on every animation frame. */
const FieldLayer = memo(function FieldLayer({ scene, id }: { scene: BookScene; id: string }) {
  return <>{scene.field.map((it, i) => fieldItem(it, i, id + 'net', scene.fs?.[i]))}</>
})

export function BookFrame({ scene, t, maxHeight, step, stepOpacity = 1, clean, flow, rot }: { scene: BookScene; t: number; maxHeight?: number; step?: number; stepOpacity?: number; clean?: boolean; flow?: number[]; rot?: boolean }) {
  const id = 'bf' + useId().replace(/:/g, '')
  const f = frameAt(scene, t, flow)
  const movers = new Set<string>()
  // a small shuffle to keep an angle open is not a move worth a ring
  if (step !== undefined && step < scene.steps - 1) {
    for (const p of scene.players) { const a = posAt(scene, p, step), b = posAt(scene, p, step + 1); if (!p.quiet && Math.hypot(b[0] - a[0], b[1] - a[1]) > 4) movers.add(p.id) }
  }
  // clean view: only the players and the ball move, as on a real pitch (no arrows, rings or ball trails)
  if (clean) return (
    <Frame id={id} maxHeight={maxHeight} view={viewOf(scene)} rot={rot} bg={scene.bg}>
      <FieldLayer scene={scene} id={id} />
      {f.players.map(({ p, at }) => playerDot(p.t, at, p.l, 'p' + p.id, scene.ps, p.n))}
      {f.balls.map((b, i) => ballDot(b, 'b' + i, scene.bs))}
    </Frame>
  )
  return (
    <Frame id={id} maxHeight={maxHeight} view={viewOf(scene)} rot={rot} bg={scene.bg}>
      <FieldLayer scene={scene} id={id} />
      {step !== undefined && step > 0 && <MarkPaths scene={scene} ms={drawn(marks(scene, step - 1, Math.min(step, scene.steps - 1)))} id={id} opacity={0.2} />}
      {step !== undefined && step < scene.steps - 1 && stepOpacity > 0 && <MarkPaths scene={scene} ms={drawn(marks(scene, step, step + 1))} id={id} opacity={stepOpacity} />}
      {f.trails.map(([a, b, shot], i) => { const y = styleOf(scene)[shot ? 'shot' : 'pass']; return <line key={'t' + i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={y.stroke} strokeOpacity={0.75} strokeWidth={y.width} strokeDasharray={y.dash} strokeLinecap="round" /> })}
      {f.players.filter(({ p }) => movers.has(p.id)).map(({ p, at }) => <circle key={'h' + p.id} cx={at[0]} cy={at[1]} r={6.6 * (scene.ps ?? 1)} fill="none" stroke="#FFE45C" strokeWidth={0.9} strokeOpacity={0.9} />)}
      {f.players.map(({ p, at }) => playerDot(p.t, at, p.l, 'p' + p.id, scene.ps, p.n))}
      {f.balls.map((b, i) => ballDot(b, 'b' + i, scene.bs))}
    </Frame>
  )
}

/** The line key under a book diagram (only the line types this drill uses). */
export function LineKey({ scene, label }: { scene: BookScene; label: (k: 'run' | 'drib' | 'pass' | 'shot' | 'lob') => string }) {
  const st = styleOf(scene)
  const used = new Set(marks(scene, 0, bookSteps(scene) - 1).map((m) => m.kind))
  const kinds = (['run', 'drib', 'pass', 'shot', 'lob'] as const).filter((k) => used.has(k))
  if (!kinds.length) return null
  return (
    <ul className="linekey">
      {kinds.map((k) => {
        const y = st[k]
        const d = k === 'drib' ? 'M2 6 q2.5 -4 5 0 t5 0 t5 0 t5 0' : k === 'lob' ? 'M2 9 Q12 -1 22 9' : 'M2 6 H22'
        return (
          <li key={k}>
            <svg viewBox="0 0 28 12" width="28" height="12" aria-hidden="true">
              <rect width="28" height="12" rx="3" fill="#2E8B57" />
              <path d={d} fill="none" stroke={y.stroke} strokeWidth={y.width * 1.3} strokeDasharray={y.dash ? y.dash.split(' ').map((n) => +n * 1.3).join(' ') : undefined} strokeLinecap="round" />
            </svg>
            {label(k)}
          </li>
        )
      })}
    </ul>
  )
}
