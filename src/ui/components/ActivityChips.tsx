import { useState } from 'react'
import type { Activity, ActivityType } from '../../domain'
import { S } from '../strings'
import { Button } from './Button'
import { Field, Input, Segment } from './Field'
import { IconActivity, IconBike, IconGym, IconPlus } from './Icons'
import { Sheet } from './Sheet'
import s from './ActivityChips.module.css'

interface Props {
  activities: Activity[]
  onAdd: (type: ActivityType, minutes: number | null, note: string) => Promise<void> | void
  onRemove: (id: string) => Promise<void> | void
}

const icons = { gym: IconGym, bike: IconBike, other: IconActivity }
const labels = { gym: S.activity.gym, bike: S.activity.bike, other: S.activity.other }

export function ActivityChips({ activities, onAdd, onRemove }: Props) {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Activity | null>(null)
  const [type, setType] = useState<ActivityType>('gym')
  const [minutes, setMinutes] = useState('')
  const [note, setNote] = useState('')

  return (
    <div className={s.wrap}>
      {activities.map((a) => {
        const Icon = icons[a.type]
        return (
          <button key={a.id} type="button" className={s.chip} onClick={() => setEditing(a)}>
            <Icon /> {labels[a.type]}
            {a.minutes ? ` · ${a.minutes} min` : ''}
          </button>
        )
      })}
      <button type="button" className={`${s.chip} ${s.add}`} onClick={() => setOpen(true)}>
        <IconPlus /> {S.activity.add}
      </button>

      {open ? (
        <Sheet title={S.activity.add} onClose={() => setOpen(false)}>
          <Segment
            value={type}
            onChange={setType}
            ariaLabel="activity type"
            options={[
              { value: 'gym', label: S.activity.gym },
              { value: 'bike', label: S.activity.bike },
              { value: 'other', label: S.activity.other },
            ]}
          />
          <Field label={S.activity.minutes}>
            <Input
              type="number"
              inputMode="numeric"
              min={0}
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
            />
          </Field>
          <Field label={S.activity.note}>
            <Input value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
          <Button
            variant="primary"
            block
            onClick={async () => {
              const m = minutes.trim() === '' ? null : Math.max(0, Math.round(Number(minutes)))
              await onAdd(type, Number.isFinite(m as number) ? m : null, note.trim())
              setOpen(false)
              setMinutes('')
              setNote('')
            }}
          >
            {S.entry.add}
          </Button>
        </Sheet>
      ) : null}

      {editing ? (
        <Sheet title={labels[editing.type]} onClose={() => setEditing(null)}>
          <p className="muted">
            {editing.minutes ? `${editing.minutes} min` : '—'}
            {editing.note ? ` · ${editing.note}` : ''}
          </p>
          <Button
            variant="danger"
            block
            onClick={async () => {
              await onRemove(editing.id)
              setEditing(null)
            }}
          >
            {S.activity.remove}
          </Button>
        </Sheet>
      ) : null}
    </div>
  )
}
