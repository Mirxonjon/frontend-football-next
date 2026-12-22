/**
 * Real PDF file from a printable sheet (no print dialog): each block of the sheet is drawn to a
 * picture and laid out on A4 pages, a block that does not fit goes to the next page whole.
 * The libraries are loaded only when the coach presses the button.
 */
import { tr } from './i18n'
import { getPrefs } from './store'

type Say = 'pdfMaking' | 'mtImgMaking' | 'tgSending'
/** Drawing scale of the blocks: 1.5 keeps text sharp on A4 and the file small enough to send quickly. */
const S = 1.5

/** A small status line at the bottom of the screen while the PDF is made (drawing freezes the page for a moment). */
function status() {
  const el = document.createElement('div')
  el.className = 'pdf-status'
  el.setAttribute('role', 'status')
  document.body.appendChild(el)
  const t = (k: Say) => tr(getPrefs().lang, k)
  return { say: (k: Say) => { el.textContent = '⏳ ' + t(k) }, done: () => el.remove() }
}
const paint = () => new Promise((ok) => setTimeout(ok, 16)) // a frame for the browser to paint; not rAF, which stops in hidden tabs

export async function sheetToPdf(sheet: HTMLElement, fileName: string, _caption?: string): Promise<void> {
  const st = status()
  st.say('pdfMaking')
  try { await makeAndSave(sheet, fileName, st.say) } finally { st.done() }
}

async function makeAndSave(sheet: HTMLElement, fileName: string, say: (k: Say) => void): Promise<void> {
  const [{ jsPDF }, { default: html2canvas }] = await Promise.all([import('jspdf'), import('html2canvas')])
  // let the drawings lay out
  await new Promise((ok) => requestAnimationFrame(() => setTimeout(ok, 120)))
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true })
  const PW = 210, PH = 297, M = 12, W = PW - 2 * M
  const scale = W / sheet.clientWidth
  const room = PH - 2 * M
  let y = M
  const place = (src: HTMLCanvasElement, sy: number, sh: number) => {
    const piece = document.createElement('canvas')
    piece.width = src.width; piece.height = Math.max(1, Math.round(sh))
    piece.getContext('2d')!.drawImage(src, 0, sy, src.width, sh, 0, 0, src.width, sh)
    const h = (sh / S) * scale
    if (y + h > PH - M && y > M) { pdf.addPage(); y = M }
    pdf.addImage(piece.toDataURL('image/jpeg', 0.8), 'JPEG', M, y, W, h)
    y += h + 2.5
  }
  // Each html2canvas call copies the whole page first (~3 s on a phone), so the sheet is drawn in a few
  // tall shots and the blocks are cut out of them. CHUNK keeps a shot under the phone canvas size limit.
  const CHUNK = 4000
  const kids = (Array.from(sheet.children) as HTMLElement[]).filter((el) => el.offsetHeight)
  const sheetTop = sheet.getBoundingClientRect().top
  const sheetH = Math.max(sheet.scrollHeight, ...kids.map((el) => el.getBoundingClientRect().bottom - sheetTop))
  // copy only the sheet (and the styles in <head>): behind it the page may hold the whole drill library
  const ignoreElements = (n: Element) => !document.head.contains(n) && !n.contains(sheet) && !sheet.contains(n)
  let shot: { canvas: HTMLCanvasElement; top: number; bottom: number } | null = null
  for (const el of kids) {
    const r = el.getBoundingClientRect()
    const eTop = r.top - sheetTop, eBot = r.bottom - sheetTop
    if (!shot || eTop < shot.top || eBot > shot.bottom) {
      await paint() // let the status line show before drawing freezes the page
      const height = Math.ceil(Math.max(eBot - eTop, Math.min(CHUNK, sheetH - eTop)))
      const canvas = await html2canvas(sheet, { scale: S, backgroundColor: '#ffffff', logging: false, useCORS: true, y: eTop, height, ignoreElements })
      shot = { canvas, top: eTop, bottom: eTop + height }
    }
    const canvas = shot.canvas
    const start = Math.round((eTop - shot.top) * S), end = Math.min(canvas.height, Math.round((eBot - shot.top) * S))
    if ((end - start) / S * scale <= room) { place(canvas, start, end - start); continue }
    // taller than a page (a phase with many drills, a long grid of steps): cut between its parts
    const cuts = [...new Set((Array.from(el.querySelectorAll(':scope > *, :scope > * > *')) as HTMLElement[])
      .map((c) => start + Math.round((c.getBoundingClientRect().top - r.top) * S)).filter((v) => v > start && v < end))].sort((x, z) => x - z)
    let from = start
    while (from < end) {
      const left = (PH - M - y) / scale * S
      const max = y > M ? left : room / scale * S
      let to = end
      if (to - from > max) {
        const fit = cuts.filter((c) => c > from && c - from <= max)
        if (fit.length) to = fit[fit.length - 1]
        else if (y > M) { pdf.addPage(); y = M; continue }
        else to = from + max
      }
      place(canvas, from, to - from)
      from = to
    }
  }
  const file = new File([pdf.output('blob')], fileName, { type: 'application/pdf' })
  await handOver(file, say)
}

/** Gives the finished file to the coach: Telegram chat, the phone's share sheet, or a download. */
async function handOver(file: File, say: (k: Say) => void): Promise<void> {
  // inside Telegram downloads do not work: the file goes to the chat with the bot
  const tg = await import('./telegram')
  if (tg.inTelegram()) say('tgSending')
  if (await tg.sendToChat(file)) return
  // phones: offer the share sheet (save to files, Telegram…); otherwise download
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean }
  const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
  if (mobile && nav.canShare?.({ files: [file] })) {
    try { await nav.share({ files: [file], title: file.name }); return } catch (e) { if ((e as Error).name === 'AbortError') return }
  }
  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url; a.download = file.name
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}

/** The sheet as one picture (PNG), for a chat or a story. */
export async function sheetToImage(sheet: HTMLElement, fileName: string): Promise<void> {
  const st = status()
  st.say('mtImgMaking')
  try {
    const { default: html2canvas } = await import('html2canvas')
    await paint()
    const canvas = await html2canvas(sheet, { scale: 2, backgroundColor: '#ffffff', logging: false, useCORS: true, ignoreElements: (n) => !document.head.contains(n) && !n.contains(sheet) && !sheet.contains(n) })
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/png'))
    if (blob) await handOver(new File([blob], fileName, { type: 'image/png' }), st.say)
  } finally { st.done() }
}

/** A file name from a title: letters, digits and dashes only. */
export const pdfName = (title: string) => (title.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60) || 'pro-football') + '.pdf'
