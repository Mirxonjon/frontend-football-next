import Link from 'next/link'
import type { ReactNode } from 'react'
import { useT } from '../hooks'
import { setPrefs } from '../store'
import { useInTelegram } from '../telegram'

/** The logo: to the site's home page; inside Telegram, where that page has nothing to do, to "Bugun". */
export function SiteLink({ className, children }: { className: string; children: ReactNode }) {
  const { t } = useT()
  if (useInTelegram()) return <a className={className} href="/murabbiy" aria-label={t('home')} onClick={(e) => { e.preventDefault(); setPrefs({ tab: 'home', cab: false }) }}>{children}</a>
  return <Link className={className} href="/" aria-label={t('toSite')} title={t('toSite')}>{children}</Link>
}
