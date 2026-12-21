import { round } from '../domain'

export function fmtKcal(n: number): string {
  return String(Math.round(n))
}

export function fmtGrams(n: number): string {
  const r = round(n, n < 10 ? 1 : 0)
  return Number.isInteger(r) ? String(r) : r.toFixed(1)
}

export function fmtAmount(amount: number, unit: string): string {
  const a = Number.isInteger(amount) ? String(amount) : String(round(amount, 1))
  return unit === 'unit' ? `${a} ${amount === 1 ? 'unit' : 'units'}` : `${a} ${unit}`
}

export function fmtTime(d: Date): string {
  return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: false })
}

export function fmtDate(d: Date): string {
  return d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })
}

export function fmtDateShort(d: Date): string {
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}

export function fmtWeekday(d: Date): string {
  return d.toLocaleDateString(undefined, { weekday: 'narrow' })
}

/** For <input type="datetime-local">: local time, minute precision. */
export function toLocalInput(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}

export function fromLocalInput(s: string): Date | null {
  const d = new Date(s)
  return Number.isNaN(d.getTime()) ? null : d
}

/** "30,5" or "30.5" → 30.5; "" → 0; anything else non-numeric → NaN. */
export function parseDecimal(v: string): number {
  return Number(v.trim().replace(',', '.'))
}
