import { useEffect, type ReactNode } from 'react'
import { S } from '../strings'
import { Button } from './Button'
import { IconClose } from './Icons'
import s from './Sheet.module.css'

interface Props {
  title: string
  onClose: () => void
  children: ReactNode
}

/** Bottom sheet; closes on backdrop tap and Escape. */
export function Sheet({ title, onClose, children }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])
  return (
    <div className={s.backdrop} onClick={onClose}>
      <div
        className={s.sheet}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={s.grip} />
        <div className={s.head}>
          <h2 className={s.title}>{title}</h2>
          <Button variant="subtle" icon aria-label={S.common.close} onClick={onClose}>
            <IconClose />
          </Button>
        </div>
        {children}
      </div>
    </div>
  )
}
