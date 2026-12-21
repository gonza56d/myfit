import type { InputHTMLAttributes, ReactNode } from 'react'
import s from './Field.module.css'

interface FieldProps {
  label: string
  hint?: string
  error?: string
  children: ReactNode
}

export function Field({ label, hint, error, children }: FieldProps) {
  return (
    <label className={s.field}>
      <span className={s.label}>{label}</span>
      {children}
      {hint && !error ? <span className={s.hint}>{hint}</span> : null}
      {error ? <span className={s.error}>{error}</span> : null}
    </label>
  )
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={s.control} {...props} />
}

export function Row({ children }: { children: ReactNode }) {
  return <div className={s.row}>{children}</div>
}

export function Inline({ children }: { children: ReactNode }) {
  return <label className={s.inline}>{children}</label>
}

interface SegmentProps<T extends string> {
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
  ariaLabel: string
}

export function Segment<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
}: SegmentProps<T>) {
  return (
    <div className={s.segment} role="group" aria-label={ariaLabel}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
