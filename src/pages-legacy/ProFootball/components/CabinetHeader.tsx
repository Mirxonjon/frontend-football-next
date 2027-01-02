import { menu } from '@/content/pages'
import PfMark from '@/components/ui/Logo/PfMark'
import { useT } from '../hooks'
import { signInUrl, useSync } from '../sync'
import { SiteLink } from './SiteLink'

/** The coach's cabinet belongs to the whole site, so it gets the main site's menu instead of the Murabbiy one. */
export function CabinetHeader({ children }: { children: React.ReactNode }) {
  const { t, lang } = useT()
  const { status } = useSync()
  const links = menu.map((m) => (
    <a key={m.id} href={m.path} {...(m.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{lang === 'ru' ? m.name_ru : m.name}</a>
  ))
  const signIn = status === 'signedOut' && <a className="cab-in" href={signInUrl()}>{t('signIn')}</a>
  return (
    <header className="cab-top">
      <SiteLink className="cab-logo"><PfMark size={40} /><span><b>Pro Football</b><small className="to-site">← {t('toSite')}</small></span></SiteLink>
      <nav className="cab-menu" aria-label={t('siteMenu')}>{links}</nav>
      <div className="cab-ctl">
        {children}
        {signIn}
        <details className="cab-burger">
          <summary aria-label={t('siteMenu')}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg></summary>
          <nav aria-label={t('siteMenu')}>{links}{signIn}</nav>
        </details>
      </div>
    </header>
  )
}
