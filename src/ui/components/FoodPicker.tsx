import { useMemo, useState } from 'react'
import { proteinDensity, scaleMacros, type Food } from '../../domain'
import { foodLabel } from '../../data/foods'
import { fmtGrams, fmtKcal, fromLocalInput, toLocalInput } from '../format'
import { matchesFood, readRecent, rememberRecent } from '../foodSearch'
import { S } from '../strings'
import { Button } from './Button'
import { Field, Input, Row } from './Field'
import { IconPlus } from './Icons'
import s from './FoodPicker.module.css'

interface Props {
  foods: Food[]
  defaultTime: Date
  onAdd: (food: Food, amount: number, eatenAt: Date) => Promise<void> | void
  onCreateFood: () => void
}

export function FoodPicker({ foods, defaultTime, onAdd, onCreateFood }: Props) {
  const [q, setQ] = useState('')
  const [food, setFood] = useState<Food | null>(null)
  const [amount, setAmount] = useState('')
  const [time, setTime] = useState(toLocalInput(defaultTime))
  const [busy, setBusy] = useState(false)

  const recent = useMemo(() => {
    const ids = readRecent()
    return ids.map((id) => foods.find((f) => f.id === id)).filter((f): f is Food => !!f)
  }, [foods])

  const filtered = useMemo(() => foods.filter((f) => matchesFood(f, q)), [foods, q])
  const groups = useMemo(() => {
    const m = new Map<string, Food[]>()
    for (const f of filtered) m.set(f.kind, [...(m.get(f.kind) ?? []), f])
    return [...m.entries()]
  }, [filtered])

  if (foods.length === 0) {
    return (
      <div className="empty">
        <p>{S.day.noFoods}</p>
        <Button variant="primary" onClick={onCreateFood}>
          <IconPlus /> {S.day.createFirstFood}
        </Button>
      </div>
    )
  }

  if (!food) {
    return (
      <>
        <Input
          autoFocus
          placeholder={S.entry.searchFoods}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          inputMode="search"
        />
        <div className={s.list}>
          {!q && recent.length > 0 ? (
            <>
              <div className={s.group}>Recent</div>
              {recent.map((f) => (
                <FoodItem key={`r-${f.id}`} food={f} onPick={() => pick(f)} />
              ))}
            </>
          ) : null}
          {groups.map(([kind, items]) => (
            <div key={kind}>
              <div className={s.group}>{kind}</div>
              {items.map((f) => (
                <FoodItem key={f.id} food={f} onPick={() => pick(f)} />
              ))}
            </div>
          ))}
          {filtered.length === 0 ? <p className="muted center">{S.foods.noMatch}</p> : null}
        </div>
        <Button variant="ghost" block onClick={onCreateFood}>
          <IconPlus /> {S.foods.new}
        </Button>
      </>
    )
  }

  const amt = Number(amount)
  const valid = Number.isFinite(amt) && amt > 0 && fromLocalInput(time) !== null
  const preview = valid ? scaleMacros(food.macros, food.per.amount, amt) : null

  return (
    <div className={s.selected}>
      <div className="spread">
        <div>
          <div className={s.name}>{foodLabel(food)}</div>
          <div className={s.meta}>
            {fmtKcal(food.macros.kcal)} kcal · {fmtGrams(food.macros.protein)} g protein{' '}
            {S.entry.perHint(food.per.amount, food.per.unit)}
          </div>
        </div>
        <Button variant="subtle" small onClick={() => setFood(null)}>
          {S.common.back}
        </Button>
      </div>
      <Row>
        <Field label={`${S.entry.amount} (${food.per.unit})`}>
          <Input
            autoFocus
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </Field>
        <Field label={S.entry.time}>
          <Input type="datetime-local" value={time} onChange={(e) => setTime(e.target.value)} />
        </Field>
      </Row>
      <div className={s.preview}>
        <span className="muted">{S.entry.willAdd}</span>
        <span>
          <strong>{preview ? fmtKcal(preview.kcal) : '–'}</strong> kcal ·{' '}
          <strong>{preview ? fmtGrams(preview.protein) : '–'}</strong> g protein
        </span>
      </div>
      <Button
        variant="primary"
        block
        disabled={!valid || busy}
        onClick={async () => {
          const at = fromLocalInput(time)
          if (!valid || !at) return
          setBusy(true)
          try {
            await onAdd(food, amt, at)
            rememberRecent(food.id)
          } finally {
            setBusy(false)
          }
        }}
      >
        {S.entry.add}
      </Button>
    </div>
  )

  function pick(f: Food) {
    setFood(f)
    setAmount(String(f.per.amount))
  }
}

function FoodItem({ food, onPick }: { food: Food; onPick: () => void }) {
  return (
    <button type="button" className={s.item} onClick={onPick} aria-label={foodLabel(food)}>
      <span>
        <span className={s.name}>{food.subkind || food.kind}</span>
        {food.isAlcohol ? <span className="swatch alcohol" style={{ marginLeft: 8 }} /> : null}
      </span>
      <span className={s.meta}>
        {fmtKcal(food.macros.kcal)} kcal · {fmtGrams(food.macros.protein)} g ·{' '}
        {fmtGrams(proteinDensity(food.macros))} g/100
      </span>
    </button>
  )
}
