import type { Entry, Section } from '../../domain'
import { fmtAmount, fmtGrams, fmtKcal, fmtTime } from '../format'
import { S } from '../strings'
import { IconDrink, IconWarn } from './Icons'
import s from './SectionList.module.css'

interface Props {
  sections: Section[]
  heavyKinds: Set<string>
  onEdit: (entry: Entry) => void
}

function gapLabel(minutes: number): string {
  return minutes >= 120 ? S.day.quietHours(Math.round(minutes / 60)) : S.day.quietMinutes(minutes)
}

export function SectionList({ sections, heavyKinds, onEdit }: Props) {
  return (
    <div className={s.list}>
      {sections.map((sec, i) => (
        <div key={sec.start.getTime()}>
          {sec.gapMinutesBefore !== null && i > 0 ? (
            <div className={s.gap}>{gapLabel(sec.gapMinutesBefore)}</div>
          ) : null}
          <section className={s.section} aria-label={`${fmtTime(sec.start)} section`}>
            <div className={s.head}>
              <span className={s.time}>
                {fmtTime(sec.start)}
                {sec.end.getTime() !== sec.start.getTime() ? ` – ${fmtTime(sec.end)}` : ''}
              </span>
              <span className={s.totals}>
                {fmtKcal(sec.totals.kcal)} kcal · {fmtGrams(sec.totals.protein)} g
              </span>
            </div>
            {sec.entries.map((e) => (
              <button
                key={e.id}
                type="button"
                className={s.entry}
                onClick={() => onEdit(e)}
                aria-label={`${S.entry.edit}: ${e.kind}${e.subkind ? ` ${e.subkind}` : ''}, ${fmtAmount(e.amount, e.unit)}, ${fmtKcal(e.macros.kcal)} kcal`}
              >
                <span className={s.title}>
                  {e.kind}
                  {e.isAlcohol ? <IconDrink className={s.alc} aria-label={S.day.alcohol} /> : null}
                  {heavyKinds.has(e.kindKey) ? (
                    <IconWarn className={s.warn} aria-label={S.day.heavyKind} />
                  ) : null}
                </span>
                <span className={s.kcal}>{fmtKcal(e.macros.kcal)} kcal</span>
                <span className={s.sub}>
                  {e.subkind ? `${e.subkind} · ` : ''}
                  {fmtAmount(e.amount, e.unit)} · {fmtTime(e.eatenAt)}
                </span>
                <span className={s.prot}>{fmtGrams(e.macros.protein)} g protein</span>
              </button>
            ))}
          </section>
        </div>
      ))}
    </div>
  )
}
