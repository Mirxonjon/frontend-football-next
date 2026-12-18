import type { Player } from '../types'

/** Player's photo, or the shirt number in a circle. */
export function Avatar({ p, size = 32 }: { p: Pick<Player, 'photo' | 'num' | 'name'>; size?: number }) {
  const st = { width: size, height: size, fontSize: Math.round(size * 0.46) }
  return p.photo
    ? <img className="avatar" src={p.photo} alt={p.name} style={st} />
    : <span className="avatar no-photo" style={st} aria-hidden="true">{p.num}</span>
}

/** Read an image file and make a square JPEG data URL (centre crop), small enough to sync. */
export async function photoFromFile(file: File, side = 320): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = url })
    const s = Math.min(img.naturalWidth, img.naturalHeight)
    const c = document.createElement('canvas')
    c.width = c.height = side
    const g = c.getContext('2d')!
    g.imageSmoothingQuality = 'high'
    g.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, side, side)
    let q = 0.82, out = c.toDataURL('image/jpeg', q)
    while (out.length > 45_000 && q > 0.4) { q -= 0.1; out = c.toDataURL('image/jpeg', q) }
    return out
  } finally { URL.revokeObjectURL(url) }
}
