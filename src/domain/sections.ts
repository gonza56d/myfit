import { totalsOf } from './macros'
import type { DayTotals, Entry } from './types'

/** A new section starts after a gap of at least this long since the previous entry. */
export const SECTION_GAP_MS = 60 * 60 * 1000

export interface Section {
  start: Date
  end: Date
  entries: Entry[]
  totals: DayTotals
  /** Minutes without food before this section (null for the first one). */
  gapMinutesBefore: number | null
}

/**
 * Groups entries by eating proximity (rolling): an entry joins the current
 * section when fewer than 60 minutes passed since the *previous* entry, so
 * 12:00, 12:59 and 13:15 form one section, while a 60-minute silence splits.
 */
export function groupIntoSections(entries: readonly Entry[]): Section[] {
  const sorted = [...entries].sort((a, b) => a.eatenAt.getTime() - b.eatenAt.getTime())
  const sections: Section[] = []
  let current: Entry[] = []

  const flush = () => {
    if (current.length === 0) return
    const start = current[0].eatenAt
    const end = current[current.length - 1].eatenAt
    const prev = sections[sections.length - 1]
    sections.push({
      start,
      end,
      entries: current,
      totals: totalsOf(current),
      gapMinutesBefore: prev ? Math.round((start.getTime() - prev.end.getTime()) / 60_000) : null,
    })
    current = []
  }

  for (const e of sorted) {
    const last = current[current.length - 1]
    if (last && e.eatenAt.getTime() - last.eatenAt.getTime() >= SECTION_GAP_MS) flush()
    current.push(e)
  }
  flush()
  return sections
}
