import { refreshContent, useContent } from '../content'
import { useT } from '../hooks'
import { EmptyState } from './Icon'

/** Nothing to list: the library is still loading, could not be loaded, or the filter matches no drill (`plans`: no ready plan). */
export function DrillsEmpty({ onClear, plans }: { onClear: () => void; plans?: boolean }) {
  const { t } = useT()
  const { ready, failed } = useContent()
  if (!ready && !failed) return <div role="status"><EmptyState icon="target" title={t('esLoadingT')} /></div>
  if (!ready) return (
    <EmptyState icon="target" title={t('esFailedT')} text={t('esFailed')}>
      <button className="btn ghost" onClick={() => refreshContent()}>{t('esRetry')}</button>
    </EmptyState>
  )
  return (
    <EmptyState icon="target" title={t(plans ? 'noPlansT' : 'esFilterT')} text={t(plans ? 'noPlans' : 'esFilter')}>
      <button className="btn ghost" onClick={onClear}>{t('clearFilters')}</button>
    </EmptyState>
  )
}
