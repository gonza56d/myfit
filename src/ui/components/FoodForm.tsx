import { useState, type FormEvent } from 'react'
import { findDuplicateFood, proteinDensity, type Food, type Unit } from '../../domain'
import { foodLabel, type FoodInput } from '../../data/foods'
import { fmtGrams } from '../format'
import { S } from '../strings'
import { Button } from './Button'
import { Field, Inline, Input, Row, Segment } from './Field'

interface Props {
  initial?: Food
  /** The user's other foods; (kind, subkind) must not collide with any of them. */
  others: Food[]
  kinds: string[]
  onSubmit: (input: FoodInput) => Promise<void> | void
  onDelete?: () => Promise<void> | void
}

const units: { value: Unit; label: string }[] = [
  { value: 'g', label: S.foods.unit.g },
  { value: 'ml', label: S.foods.unit.ml },
  { value: 'unit', label: S.foods.unit.unit },
]

export function FoodForm({ initial, others, kinds, onSubmit, onDelete }: Props) {
  const [kind, setKind] = useState(initial?.kind ?? '')
  const [subkind, setSubkind] = useState(initial?.subkind ?? '')
  const [unit, setUnit] = useState<Unit>(initial?.per.unit ?? 'g')
  const [perAmount, setPerAmount] = useState(String(initial?.per.amount ?? 100))
  const [kcal, setKcal] = useState(initial ? String(initial.macros.kcal) : '')
  const [protein, setProtein] = useState(initial ? String(initial.macros.protein) : '')
  const [fat, setFat] = useState(initial ? String(initial.macros.fat) : '')
  const [carbs, setCarbs] = useState(initial ? String(initial.macros.carbs) : '')
  const [isAlcohol, setIsAlcohol] = useState(initial?.isAlcohol ?? false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState(false)

  const nums = {
    per: Number(perAmount),
    kcal: Number(kcal || 0),
    protein: Number(protein || 0),
    fat: Number(fat || 0),
    carbs: Number(carbs || 0),
  }
  const numbersOk =
    Number.isFinite(nums.per) &&
    nums.per > 0 &&
    [nums.kcal, nums.protein, nums.fat, nums.carbs].every((n) => Number.isFinite(n) && n >= 0)
  const density = numbersOk
    ? proteinDensity({ kcal: nums.kcal, protein: nums.protein, fat: 0, carbs: 0 })
    : 0

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!kind.trim() || !subkind.trim()) return setError(S.foods.required)
    const dup = findDuplicateFood(others, kind, subkind, initial?.id)
    if (dup) return setError(S.foods.duplicate(foodLabel(dup)))
    if (!numbersOk) return setError(S.foods.invalidNumbers)
    setError('')
    setBusy(true)
    try {
      await onSubmit({
        kind,
        subkind,
        per: { amount: nums.per, unit },
        macros: { kcal: nums.kcal, protein: nums.protein, fat: nums.fat, carbs: nums.carbs },
        isAlcohol,
      })
    } finally {
      setBusy(false)
    }
  }

  function changeUnit(u: Unit) {
    setUnit(u)
    if (!initial) setPerAmount(u === 'unit' ? '1' : '100')
  }

  return (
    <form className="stack" onSubmit={submit}>
      <Field label={S.foods.kind} hint={S.foods.kindHint}>
        <Input
          list="kinds"
          value={kind}
          onChange={(e) => setKind(e.target.value)}
          autoCapitalize="sentences"
        />
        <datalist id="kinds">
          {kinds.map((k) => (
            <option key={k} value={k} />
          ))}
        </datalist>
      </Field>
      <Field label={S.foods.subkind} hint={S.foods.subkindHint}>
        <Input
          value={subkind}
          onChange={(e) => setSubkind(e.target.value)}
          autoCapitalize="sentences"
        />
      </Field>
      <Row>
        <Field label={S.foods.per}>
          <Input
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            value={perAmount}
            onChange={(e) => setPerAmount(e.target.value)}
          />
        </Field>
        <Field label=" ">
          <Segment value={unit} options={units} onChange={changeUnit} ariaLabel="unit" />
        </Field>
      </Row>
      <Row>
        <Field label={S.foods.kcal}>
          <Input
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            value={kcal}
            onChange={(e) => setKcal(e.target.value)}
          />
        </Field>
        <Field label={S.foods.protein}>
          <Input
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            value={protein}
            onChange={(e) => setProtein(e.target.value)}
          />
        </Field>
      </Row>
      <Row>
        <Field label={S.foods.fat}>
          <Input
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            value={fat}
            onChange={(e) => setFat(e.target.value)}
          />
        </Field>
        <Field label={S.foods.carbs}>
          <Input
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            value={carbs}
            onChange={(e) => setCarbs(e.target.value)}
          />
        </Field>
      </Row>
      <Inline>
        <input
          type="checkbox"
          checked={isAlcohol}
          onChange={(e) => setIsAlcohol(e.target.checked)}
        />
        <span>
          <div>{S.foods.isAlcohol}</div>
          <div className="faint small">{S.foods.isAlcoholHint}</div>
        </span>
      </Inline>
      {numbersOk && nums.kcal > 0 ? (
        <p className="faint small">{S.foods.density(Number(fmtGrams(density)))}</p>
      ) : null}
      {error ? <p className="bad small">{error}</p> : null}
      <Button variant="primary" block type="submit" disabled={busy}>
        {initial ? S.foods.save : S.foods.create}
      </Button>
      {onDelete ? (
        confirm ? (
          <Row>
            <Button variant="ghost" onClick={() => setConfirm(false)}>
              {S.entry.cancel}
            </Button>
            <Button variant="danger" disabled={busy} onClick={() => onDelete()}>
              {S.foods.deleteConfirm}
            </Button>
          </Row>
        ) : (
          <Button variant="danger" block onClick={() => setConfirm(true)}>
            {S.foods.delete}
          </Button>
        )
      ) : null}
    </form>
  )
}
