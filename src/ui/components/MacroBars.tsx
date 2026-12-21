import {
  KCAL_PER_GRAM,
  kcalStatus,
  progress,
  proteinStatus,
  type DayTotals,
  type Objectives,
} from '../../domain'
import { fmtGrams, fmtKcal } from '../format'
import { S } from '../strings'
import { IconDrink } from './Icons'
import s from './MacroBars.module.css'

interface Props {
  totals: DayTotals
  objectives: Objectives
}

/** Day header meters: kcal (food + alcohol segments), protein, then fat / carbs shares. */
export function MacroBars({ totals, objectives }: Props) {
  const kStatus = kcalStatus(totals, objectives)
  const pStatus = proteinStatus(totals, objectives)
  const foodKcal = Math.max(0, totals.kcal - totals.alcoholKcal)
  const kcalFill = progress(totals.kcal, objectives.kcal)
  const foodShare = totals.kcal > 0 ? foodKcal / totals.kcal : 1
  const kcalLeft = Math.round(objectives.kcal - totals.kcal)
  const fatShare = totals.kcal > 0 ? Math.min(1, (totals.fat * KCAL_PER_GRAM.fat) / totals.kcal) : 0
  const carbShare =
    totals.kcal > 0 ? Math.min(1, (totals.carbs * KCAL_PER_GRAM.carbs) / totals.kcal) : 0
  const kcalClass = kStatus === 'over' ? 'bad' : kStatus === 'near' ? 'good' : ''

  return (
    <div className={s.bars}>
      <div>
        <div className={s.rowHead}>
          <span className={`${s.kcalHero} ${kcalClass}`}>
            {fmtKcal(totals.kcal)}{' '}
            <small className={s.hint}>
              / {fmtKcal(objectives.kcal)} {S.bars.kcal}
            </small>
          </span>
          <span className={`${s.hint} ${kcalClass}`}>
            {kcalLeft >= 0 ? S.bars.left(kcalLeft) : S.bars.over(-kcalLeft)}
          </span>
        </div>
        <div
          className={`${s.track} ${kStatus === 'over' ? s.over : ''}`}
          role="img"
          aria-label={`${fmtKcal(totals.kcal)} of ${fmtKcal(objectives.kcal)} kcal, ${fmtKcal(totals.alcoholKcal)} from alcohol`}
        >
          <div
            className={`${s.seg} ${s.food}`}
            style={{ width: `${kcalFill * foodShare * 100}%` }}
          />
          {totals.alcoholKcal > 0 ? (
            <div
              className={`${s.seg} ${s.alcohol}`}
              style={{ width: `${kcalFill * (1 - foodShare) * 100}%` }}
            />
          ) : null}
        </div>
        {totals.alcoholKcal > 0 ? (
          <div className={s.alcoholNote}>
            <IconDrink />
            <span>{S.day.kcalFromAlcohol(Math.round(totals.alcoholKcal))}</span>
          </div>
        ) : null}
      </div>

      <div>
        <div className={s.rowHead}>
          <span className={s.name}>{S.bars.protein}</span>
          <span className={`${s.value} ${pStatus === 'met' ? 'good' : ''}`}>
            {fmtGrams(totals.protein)} <small>/ {fmtGrams(objectives.protein)} g</small>
          </span>
        </div>
        <div
          className={`${s.track} ${pStatus === 'met' ? s.met : ''}`}
          role="img"
          aria-label={`${fmtGrams(totals.protein)} of ${fmtGrams(objectives.protein)} g protein`}
        >
          <div
            className={`${s.seg} ${s.food}`}
            style={{ width: `${progress(totals.protein, objectives.protein) * 100}%` }}
          />
        </div>
        <div className={s.hint} style={{ marginTop: 6 }}>
          {pStatus === 'met'
            ? S.bars.met
            : S.bars.toGo(Math.max(0, Math.round(objectives.protein - totals.protein)))}
        </div>
      </div>

      <div className={s.pair}>
        <div>
          <div className={s.rowHead}>
            <span className={s.name}>{S.bars.fat}</span>
            <span className={s.value}>
              {fmtGrams(totals.fat)} <small>g · {Math.round(fatShare * 100)}%</small>
            </span>
          </div>
          <div
            className={`${s.track} ${s.thin}`}
            role="img"
            aria-label={`fat ${fmtGrams(totals.fat)} g, ${Math.round(fatShare * 100)}% of kcal`}
          >
            <div className={`${s.seg} ${s.food}`} style={{ width: `${fatShare * 100}%` }} />
          </div>
        </div>
        <div>
          <div className={s.rowHead}>
            <span className={s.name}>{S.bars.carbs}</span>
            <span className={s.value}>
              {fmtGrams(totals.carbs)} <small>g · {Math.round(carbShare * 100)}%</small>
            </span>
          </div>
          <div
            className={`${s.track} ${s.thin}`}
            role="img"
            aria-label={`carbs ${fmtGrams(totals.carbs)} g, ${Math.round(carbShare * 100)}% of kcal`}
          >
            <div className={`${s.seg} ${s.food}`} style={{ width: `${carbShare * 100}%` }} />
          </div>
        </div>
      </div>
    </div>
  )
}
