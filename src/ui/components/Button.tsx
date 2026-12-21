import type { ButtonHTMLAttributes } from 'react'
import s from './Button.module.css'

type Variant = 'primary' | 'ghost' | 'danger' | 'subtle' | 'default'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  block?: boolean
  icon?: boolean
  small?: boolean
}

export function Button({ variant = 'default', block, icon, small, className, ...rest }: Props) {
  const cls = [
    s.btn,
    variant !== 'default' ? s[variant] : '',
    block ? s.block : '',
    icon ? s.icon : '',
    small ? s.small : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')
  return <button type="button" className={cls} {...rest} />
}
