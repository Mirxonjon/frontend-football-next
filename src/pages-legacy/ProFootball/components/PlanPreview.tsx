import { useState } from 'react'
import { ageText } from '../ages'
import { playersText } from '../build'
import { PHASE_COLOR, useDrills, useT } from '../hooks'
import { isLocked, useAccess } from '../premium/access'
import { PaywallModal } from '../premium/Locked'
import { PHASES, type Drill, type Template } from '../types'
import { DrillPitch } from './AnimatedPitch'
import { DrillDetail } from './DrillDetail'
import { Modal } from './Modal'

/** What is inside a ready plan, before the coach adds it. `onBack` = opened from the list of plans: closing returns there. */
export function PlanPreview({ plan, onAdd, onClose, onBack }: { plan: Template; onAdd: () => void; onClose: () => void; onBack?: () => void }) {
  const { t, L, lang } = useT()
  const access = useAccess()
  const byId = new Map(useDrills().map((d) => [d.id, d]))
  const [detail, setDetail] = useState<Drill | null>(null)
  const phases = PHASES.map((p) => ({ p, list: plan.phases[p].flatMap((id) => byId.get(id) ?? []) })).filter((x) => x.list.length)
  const mins = (list: Drill[]) => list.reduce((a, d) => a + d.min, 0)
  const total = phases.reduce((a, x) => a + mins(x.list), 0)
  return (
    <Modal title={L(plan.title)} onClose={onBack ?? onClose} sheet footer={<>
      {onBack && <button className="btn ghost" onClick={onBack}>‹ {t('back')}</button>}
      <button className="btn" onClick={onAdd}>{t('blSave')}</button>
    </>}>
      <div className="bl-plan">
        <p className="pp-chips"><span className="chip">{ageText(plan.ages, t('proAges'))}{/^\d/.test(plan.ages) && ` ${t('ages')}`}</span>{total > 0 && <span className="chip cone">{t('total')}: {total} {t('min')}</span>}</p>
        <p className="sub" style={{ margin: 0 }}>{L(plan.focus)}</p>
        {phases.map(({ p, list }) => (
          <div className="phase" key={p}>
            <div className="phase-h"><h3><span className="dot" style={{ background: PHASE_COLOR[p] }} />{t(p)} <span className="muted">{mins(list)} {t('min')}</span></h3></div>
            {list.map((d, i) => (
              <div className="drow" key={d.id + i}>
                <DrillPitch id={d.id} type={d.dia} maxHeight={44} />
                <button className="drow-main" onClick={() => setDetail(d)}><div className="n">{L(d.name)}</div><div className="m">{d.players && `${playersText(d.players, lang)} · `}{L(d.equip)}</div></button>
                <span className="mins">{d.min}′</span>
              </div>
            ))}
          </div>
        ))}
      </div>
      {detail && (!detail.custom && isLocked('drill', detail.id, access)
        ? <PaywallModal title={L(detail.name)} why="drill" onClose={() => setDetail(null)} />
        : <DrillDetail drill={detail} onClose={() => setDetail(null)} />)}
    </Modal>
  )
}
