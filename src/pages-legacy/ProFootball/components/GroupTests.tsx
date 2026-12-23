import { useState } from 'react'
import { Avatar } from './Avatar'
import { EmptyState, Ic } from './Icon'
import { Modal } from './Modal'
import { TestCard, dNum, dShort } from './PlayerProfile'
import { useT } from '../hooks'
import { useData, usePrefs } from '../store'
import { iso } from '../dates'
import { allTests, diffText, fmt, lastHeld, testSeries, trend } from '../devtests'
import { seasonOf, seasonRange, type SeasonStart } from '../progress'
import type { Eval, Player, Text } from '../types'

const W: Record<string, Text> = {
  hint: { uz: "Har bir bola faqat o'zining oldingi natijasi bilan solishtiriladi. Grafikni ko'rish uchun ismini bosing.", ru: 'Каждый ребёнок сравнивается только со своим прошлым результатом. Нажмите на имя, чтобы увидеть график.' },
  since: { uz: 'Birinchi testdan beri', ru: 'С первого теста' },
  vsPrev: { uz: 'Oldingi testga nisbatan', ru: 'По сравнению с прошлым тестом' },
  up: { uz: 'bolada yaxshilandi', ru: 'лучше' },
  same: { uz: "bolada o'zgarmadi", ru: 'без изменений' },
  down: { uz: 'bolada pasaydi', ru: 'хуже' },
  again: { uz: "O'sishni ko'rish uchun shu testni 2–3 oydan keyin takrorlang.", ru: 'Чтобы увидеть рост, повторите этот тест через 2–3 месяца.' },
  page: { uz: "O'yinchi sahifasini ochish", ru: 'Открыть страницу игрока' },
}

/** One test for the whole group: the last test days side by side and each child's change since their first result. */
export function GroupTests({ rows, open, onTest }: { rows: { p: Player; list: Eval[] }[]; open: (id: string) => void; onTest: () => void }) {
  const { t, L, lang } = useT()
  const prefs = usePrefs()
  const all = allTests(useData().ownTests)
  const [sel, setSel] = useState<string | null>(null)
  const [card, setCard] = useState<string | null>(null)
  const lists = rows.map((r) => r.list)
  const used = all.filter((x) => lastHeld(lists, x.id))
  if (!used.length) return <EmptyState icon="target" title={t('noTestsYet')}><button className="btn" onClick={onTest}><Ic n="target" />{t('testDay')}</button></EmptyState>

  // opens on the test held last (height and weight only when there is nothing else)
  const x = used.find((u) => u.id === sel) ?? [...used].sort((a, b) => Number(!a.better) - Number(!b.better) || lastHeld(lists, b.id).localeCompare(lastHeld(lists, a.id)))[0]
  const series = rows.map(({ p, list }) => ({ p, list, s: testSeries(list, x.id) }))
  const days = [...new Set(series.flatMap((r) => r.s.map((q) => q.date)))].sort().slice(-4)
  const pairs = series.filter((r) => r.s.length > 1).map((r) => diffText(x, r.s[r.s.length - 2].v, r.s[r.s.length - 1].v).tr)
  const n = (k: number) => pairs.filter((v) => v === k).length
  const shown = series.find((r) => r.p.id === card)
  const start = (prefs.seasonStart ?? 1) as SeasonStart, season = seasonOf(iso(new Date()), start)
  return <>
    <div className="filters" role="group" aria-label={t('tests')}>
      {used.map((u) => <button key={u.id} aria-pressed={u.id === x.id} onClick={() => setSel(u.id)}>{L(u.name)}</button>)}
    </div>
    {pairs.length === 0 ? <p className="gt-sum">{L(W.again)}</p>
      : x.better && <p className="gt-sum"><b>{L(W.vsPrev)}:</b> {([[1, W.up], [0, W.same], [-1, W.down]] as const).map(([k, w]) => `${lang === 'ru' ? 'у ' : ''}${n(k)} ${L(w)}`).join(', ')}.</p>}
    <div className="tw">
      <table className="dev-table gt">
        <thead><tr><th className="sticky">{t('pname')}</th>{days.map((d) => <th key={d}>{dShort(d, lang)}</th>)}<th>{L(W.since)}</th></tr></thead>
        <tbody>
          {series.map(({ p, s }) => {
            const ch = s.length > 1 ? diffText(x, s[0].v, s[s.length - 1].v) : null
            return (
              <tr key={p.id}>
                <td className="sticky"><button className="link who" disabled={!s.length} onClick={() => setCard(p.id)}><Avatar p={p} size={24} />{p.num}. {p.name}</button></td>
                {days.map((d) => {
                  const i = s.findIndex((q) => q.date === d)
                  if (i < 0) return <td key={d} data-l={dNum(d)} className="muted">—</td>
                  const tr = trend(x, s[i - 1]?.v, s[i].v)
                  return <td key={d} data-l={dNum(d)}>{fmt(s[i].v, x.step)} {L(x.unit)}{tr !== 0 && <span className={tr > 0 ? 'up' : 'down'} title={tr > 0 ? t('better') : t('worse')}>{tr > 0 ? ' ▲' : ' ▼'}</span>}</td>
                })}
                <td className="gt-ch" data-l={L(W.since)}>{ch ? <span className={ch.tr > 0 ? 'up' : ch.tr < 0 ? 'down' : undefined}>{L(ch.text)}</span> : <span className="muted">—</span>}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
    <p className="muted small-note">{L(W.hint)}</p>
    {shown && (
      <Modal title={shown.p.name} onClose={() => setCard(null)}>
        <TestCard x={x} ctx={{ p: shown.p, list: shown.list, tests: all, start, season, range: seasonRange(season, start), sex: shown.p.sex ?? 'm' }} open />
        <button className="btn ghost" onClick={() => open(shown.p.id)}>{L(W.page)}</button>
      </Modal>
    )}
  </>
}
