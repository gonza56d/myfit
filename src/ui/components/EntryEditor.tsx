import { useState } from 'react'
import { scaleMacros, type Entry } from '../../domain'
import { fmtAmount, fmtGrams, fmtKcal, fromLocalInput, toLocalInput } from '../format'
import { S } from '../strings'
import { Button } from './Button'
import { Field, Input, Row } from './Field'
import s from './FoodPicker.module.css'

interface Props {
  entry: Entry
  onSave: (changes: { amount: number; eatenAt: Date }) => Promise<void> | void
  onDelete: () => Promise<void> | void
}

export function EntryEditor({ entry, onSave, onDelete }: Props) {
  const [amount, setAmount] = useState(String(entry.amount))
  const [time, setTime] = useState(toLocalInput(entry.eatenAt))
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const amt = Number(amount)
  const at = fromLocalInput(time)
  const valid = Number.isFinite(amt) && amt > 0 && at !== null
  const preview = valid ? scaleMacros(entry.macros, entry.amount, amt) : entry.macros

  return (
    <div className={s.selected}>
      <div>
        <div className={s.name}>
          {entry.kind}
          {entry.subkind ? ` · ${entry.subkind}` : ''}
        </div>
        <div className={s.meta}>
          {fmtAmount(entry.amount, entry.unit)} · {fmtKcal(entry.macros.kcal)} kcal
        </div>
      </div>
      <Row>
        <Field label={`${S.entry.amount} (${entry.unit})`}>
          <Input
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
          <strong>{fmtKcal(preview.kcal)}</strong> kcal ·{' '}
          <strong>{fmtGrams(preview.protein)}</strong> g protein
        </span>
      </div>
      <Button
        variant="primary"
        block
        disabled={!valid || busy}
        onClick={async () => {
          if (!valid || !at) return
          setBusy(true)
          try {
            await onSave({ amount: amt, eatenAt: at })
          } finally {
            setBusy(false)
          }
        }}
      >
        {S.entry.save}
      </Button>
      {confirm ? (
        <Row>
          <Button variant="ghost" onClick={() => setConfirm(false)}>
            {S.entry.cancel}
          </Button>
          <Button
            variant="danger"
            disabled={busy}
            onClick={async () => {
              setBusy(true)
              try {
                await onDelete()
              } finally {
                setBusy(false)
              }
            }}
          >
            {S.entry.deleteConfirm}
          </Button>
        </Row>
      ) : (
        <Button variant="danger" block onClick={() => setConfirm(true)}>
          {S.entry.delete}
        </Button>
      )}
    </div>
  )
}
