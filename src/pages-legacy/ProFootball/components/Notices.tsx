import Link from 'next/link'
import { useEffect } from 'react'
import type { useNotifications } from '@/hook/useNotifications'
import { useT } from '../hooks'
import { Ic } from './Icon'
import { Modal } from './Modal'

type Notes = ReturnType<typeof useNotifications>

/** The bell next to the sun / moon switch. Visitors do not get it. */
export function BellButton({ notes, onClick }: { notes: Notes; onClick: () => void }) {
  const { t } = useT()
  if (!notes.signedIn) return null
  const label = t('ntTitle') + (notes.unread ? ': ' + notes.unread : '')
  return (
    <button className="theme-btn bell-btn" aria-label={label} title={label} onClick={onClick}>
      <Ic n="bell" />
      {notes.unread > 0 && <span className="bell-n">{notes.unread > 9 ? '9+' : notes.unread}</span>}
    </button>
  )
}

export function Notices({ notes, onClose }: { notes: Notes; onClose: () => void }) {
  const { t, lang } = useT()
  const { items, failed, open } = notes
  useEffect(() => { void open() }, [open])
  return (
    <Modal title={t('ntTitle')} onClose={onClose}>
      {items?.map((n) => (
        <div key={n.id} className={'nt' + (n.isRead ? '' : ' new')}>
          <b>{(lang === 'ru' && n.titleRu) || n.titleUz}</b>
          <p>{(lang === 'ru' && n.messageRu) || n.messageUz}</p>
          <div className="nt-f">
            <time dateTime={n.createdAt}>{new Date(n.createdAt).toLocaleDateString('ru-RU')}</time>
            {n.type === 'SUBSCRIPTION' && <Link className="btn small" href="/plans">{t('pwPlans')}</Link>}
          </div>
        </div>
      ))}
      {!items?.length && <p className="muted">{failed ? t('prErr') : items ? t('ntEmpty') : t('prLoading')}</p>}
    </Modal>
  )
}
