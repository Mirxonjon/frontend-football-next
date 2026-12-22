import { Component, type ReactNode } from 'react'
import { useT } from '../hooks'

/** One broken record (a bad link, a mistake in the admin panel) hides only the part that shows it. */
export class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(e: unknown) { console.error('Could not show a part of the page', e) }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

/** Instead of a tab that could not be shown; the menu keeps working. */
export function PageFailed() {
  const { t } = useT()
  return (
    <div className="panel" role="alert" style={{ textAlign: 'center' }}>
      <h1>{t('crashT')}</h1>
      <p className="sub">{t('crashText')}</p>
      <div className="row" style={{ justifyContent: 'center' }}><button className="btn" onClick={() => location.reload()}>{t('crashBtn')}</button></div>
    </div>
  )
}
