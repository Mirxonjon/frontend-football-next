import { Avatar } from './Avatar'
import { Frame, item, shortName } from './BookPitch'
import { useT } from '../hooks'
import { places } from '../match'
import type { Match, Player } from '../types'

const LENGTH = 140 // the drawing's own half and a little more: enough for a line-up, and shorter on a phone

/** The team standing in its shape on an upright pitch, own goal at the bottom. Without `onPlace` it is only a picture. */
export function MatchPitch({ id, shape, slots, players, onPlace, sel, warn }: { id: string; shape: string; slots: (string | null)[]; players: Map<string, Player>; onPlace?: (i: number) => void; sel?: number | null; warn?: (pid: string) => boolean }) {
  const { t } = useT()
  return (
    <div className="mt-pitch">
      <Frame id={id} rot view={[0, LENGTH]}>{item(['pitch', 'full'], 0, id + 'net')}</Frame>
      {places(shape).map(([x, y], i) => {
        const p = slots[i] ? players.get(slots[i]!) : undefined
        const st = { left: `${(y / 110) * 100}%`, top: `${((LENGTH - x) / LENGTH) * 100}%` }
        const cls = 'mt-place' + (p ? '' : ' free') + (sel === i ? ' sel' : '')
        const body = <>
          {p ? <Avatar p={p} size={38} /> : <span className="mt-plus">{onPlace ? '+' : ''}</span>}
          {p && <span className="mt-name">{p.photo ? p.num + '. ' : ''}{shortName(p.name)}</span>}
          {p && warn?.(p.id) && <b className="mt-warn" aria-hidden="true">!</b>}
        </>
        return onPlace
          ? <button type="button" key={i} className={cls} style={st} aria-pressed={sel === i} aria-label={p ? `${p.num}. ${p.name}` : t('mtEmptyPlace')} onClick={() => onPlace(i)}>{body}</button>
          : <span key={i} className={cls} style={st}>{body}</span>
      })}
    </div>
  )
}

/** 7×7 … 11×11: the coach's choice, whatever the age. */
export function SizePick({ value, onPick }: { value: Match['size']; onPick: (n: Match['size']) => void }) {
  const { t } = useT()
  return <div className="filters mt-sizes" role="group" aria-label={t('mtSize')}>{([7, 8, 9, 10, 11] as const).map((n) => <button key={n} type="button" aria-pressed={value === n} onClick={() => onPick(n)}>{n}×{n}</button>)}</div>
}
