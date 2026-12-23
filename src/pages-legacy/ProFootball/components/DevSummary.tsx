import { useT } from '../hooks'
import { devSummary, type DevSummary } from '../progress'
import type { Eval, Text } from '../types'

const STATE: Record<DevSummary['state'], { cls: string; name: Text; note: Text }> = {
  none: { cls: 'z2', name: { uz: 'Hali baholanmagan', ru: 'Ещё не оценён' }, note: { uz: "Xulosa birinchi baholashdan keyin chiqadi.", ru: 'Вывод появится после первой оценки.' } },
  once: { cls: 'z2', name: { uz: 'Yana bir marta baholang', ru: 'Оцените ещё раз' }, note: { uz: "Hozircha bitta natija bor. O'sish keyingi baholash yoki testdan keyin ko'rinadi.", ru: 'Пока есть только один результат. Рост будет виден после следующей оценки или теста.' } },
  up: { cls: 'z4', name: { uz: "O'syapti", ru: 'Растёт' }, note: { uz: "Oxirgi baho va testlar oldingisidan yaxshi.", ru: 'Последние оценки и тесты лучше предыдущих.' } },
  same: { cls: 'z2', name: { uz: "O'zgarish yo'q", ru: 'Без изменений' }, note: { uz: "Oxirgi baho va testlar oldingisi bilan deyarli bir xil.", ru: 'Последние оценки и тесты почти такие же, как предыдущие.' } },
  down: { cls: 'z1', name: { uz: 'Pasaygan', ru: 'Снижение' }, note: { uz: "Oxirgi baho va testlar oldingisidan past. Charchoq, jarohat yoki tez bo'y o'sishi sabab bo'lishi mumkin.", ru: 'Последние оценки и тесты ниже предыдущих. Причиной могут быть усталость, травма или быстрый рост.' } },
}
export const DEV_W = {
  state: { uz: 'Holati', ru: 'Состояние' },
  strong: { uz: 'Kuchli tomoni', ru: 'Сильная сторона' },
  weak: { uz: "E'tibor kerak", ru: 'Требует внимания' },
}

export function StateTag({ s }: { s: DevSummary }) {
  const { L } = useT()
  return <span className={'zt ' + STATE[s.state].cls}>{L(STATE[s.state].name)}</span>
}

export const useNames = () => { const { L } = useT(); return (x: Text[]) => x.map((n) => L(n)).join(', ') || '—' }

/** The plain-word answer at the top of a player's page: is the child growing, and what to work on. */
export function DevVerdict({ list }: { list: Eval[] }) {
  const { L } = useT()
  const names = useNames()
  const s = devSummary(list)
  return (
    <section className={'panel dv dv-' + s.state}>
      <h2>{L(STATE[s.state].name)}</h2>
      <p className="muted">{L(STATE[s.state].note)}</p>
      {s.strong.length > 0 && <dl>
        <div><dt>{L(DEV_W.strong)}</dt><dd>{names(s.strong)}</dd></div>
        <div><dt>{L(DEV_W.weak)}</dt><dd>{names(s.weak)}</dd></div>
      </dl>}
    </section>
  )
}
