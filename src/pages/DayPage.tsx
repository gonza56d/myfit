import { useCallback, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import {
  groupIntoSections,
  heavyKinds,
  hoursSince,
  isOpen,
  neighbours,
  type ActivityType,
  type Entry,
  type Food,
} from '../domain'
import {
  addEntry,
  closeDay,
  deleteEntry,
  newActivityId,
  reopenDay,
  setActivities,
  startNewDay,
  updateEntry,
  useAuth,
  useDay,
  useDays,
  useEntries,
  useFoods,
  useProfile,
} from '../data'
import { ActivityChips } from '../ui/components/ActivityChips'
import { Button } from '../ui/components/Button'
import { EntryEditor } from '../ui/components/EntryEditor'
import { FoodPicker } from '../ui/components/FoodPicker'
import { IconChevronLeft, IconChevronRight, IconPlus } from '../ui/components/Icons'
import { MacroBars } from '../ui/components/MacroBars'
import { SectionList } from '../ui/components/SectionList'
import { Sheet } from '../ui/components/Sheet'
import { fmtDate, fmtTime } from '../ui/format'
import { useNow } from '../ui/useNow'
import { S } from '../ui/strings'

export function DayPage() {
  const { user } = useAuth()
  const uid = user!.uid
  const { dayId: paramDayId } = useParams()
  const navigate = useNavigate()
  const profile = useProfile(uid)
  const days = useDays(uid)
  const foods = useFoods(uid)

  const openDayId = profile.data?.openDayId ?? null
  const dayId = paramDayId ?? openDayId ?? days.data?.[0]?.id ?? null
  const day = useDay(uid, dayId)
  const entries = useEntries(uid, dayId)

  const [picking, setPicking] = useState<Date | null>(null)
  const now = useNow()
  const [editing, setEditing] = useState<Entry | null>(null)
  const [busy, setBusy] = useState(false)

  const sections = useMemo(() => groupIntoSections(entries.data ?? []), [entries.data])
  const heavy = useMemo(
    () => heavyKinds(entries.data ?? [], day.data?.objectives.kcal ?? 0),
    [entries.data, day.data?.objectives.kcal],
  )
  const nav = dayId && days.data ? neighbours(days.data, dayId) : { olderId: null, newerId: null }
  const objectives = profile.data?.objectives ?? { kcal: 0, protein: 0 }

  const closePicker = useCallback(() => setPicking(null), [])
  const closeEditor = useCallback(() => setEditing(null), [])

  async function onStartDay() {
    setBusy(true)
    try {
      const id = await startNewDay(uid, openDayId, objectives)
      navigate(`/day/${id}`, { replace: true })
    } finally {
      setBusy(false)
    }
  }

  async function onAdd(food: Food, amount: number, eatenAt: Date) {
    let target = dayId
    // Logging with no open day auto-starts one (vault: "User-controlled day boundary").
    if (!target || (day.data && !isOpen(day.data) && !paramDayId)) {
      target = await startNewDay(uid, openDayId, objectives, eatenAt)
    }
    await addEntry(uid, target, food, amount, eatenAt)
    setPicking(null)
    if (target !== dayId) navigate(`/day/${target}`, { replace: true })
  }

  async function onAddActivity(type: ActivityType, minutes: number | null, note: string) {
    if (!day.data) return
    await setActivities(uid, day.data.id, [
      ...day.data.activities,
      { id: newActivityId(), type, minutes, note, at: new Date() },
    ])
  }

  const loading = profile.loading || days.loading || (dayId !== null && day.loading)
  if (loading && !day.data)
    return (
      <main className="page">
        <div className="spinner" />
      </main>
    )

  const d = day.data
  const viewingOpen = d ? isOpen(d) : false

  return (
    <main className="page">
      <header className="page-head">
        <Button
          variant="subtle"
          icon
          aria-label={S.day.older}
          disabled={!nav.olderId}
          onClick={() => navigate(`/day/${nav.olderId}`)}
        >
          <IconChevronLeft />
        </Button>
        <div className="center">
          <div className="h1" style={{ fontSize: 18 }}>
            {d ? fmtDate(d.startedAt) : S.day.noDay}
          </div>
          <div className="faint small nums">
            {d
              ? viewingOpen
                ? `${S.day.today} · ${S.day.started} ${fmtTime(d.startedAt)} · ${Math.floor(hoursSince(d.startedAt, now))} h`
                : `${S.day.closed} · ${fmtTime(d.startedAt)} – ${d.endedAt ? fmtTime(d.endedAt) : ''}`
              : ''}
          </div>
        </div>
        <Button
          variant="subtle"
          icon
          aria-label={S.day.newer}
          disabled={!nav.newerId}
          onClick={() => navigate(nav.newerId === openDayId ? '/' : `/day/${nav.newerId}`)}
        >
          <IconChevronRight />
        </Button>
      </header>

      {d ? (
        <section className="card">
          <MacroBars totals={d.totals} objectives={d.objectives} />
        </section>
      ) : (
        <section className="card empty">
          <p>{S.day.emptyHint}</p>
        </section>
      )}

      <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
        {d ? (
          <ActivityChips
            activities={d.activities}
            onAdd={onAddActivity}
            onRemove={(id) =>
              setActivities(
                uid,
                d.id,
                d.activities.filter((a) => a.id !== id),
              )
            }
          />
        ) : (
          <span />
        )}
      </div>

      {d && entries.data && entries.data.length > 0 ? (
        <SectionList sections={sections} heavyKinds={heavy} onEdit={setEditing} />
      ) : d ? (
        <p className="empty">{S.day.empty}</p>
      ) : null}

      <div className="row" style={{ justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
        {viewingOpen && d ? (
          <Button variant="ghost" small disabled={busy} onClick={() => closeDay(uid, d.id)}>
            {S.day.closeDay}
          </Button>
        ) : null}
        {!openDayId && d && !viewingOpen ? (
          <Button variant="ghost" small disabled={busy} onClick={() => reopenDay(uid, d.id)}>
            {S.day.reopenDay}
          </Button>
        ) : null}
        {!viewingOpen || !d ? (
          <Button variant="ghost" small disabled={busy} onClick={onStartDay}>
            {S.day.startDay}
          </Button>
        ) : null}
      </div>

      <Button
        variant="primary"
        className="fab"
        onClick={() => setPicking(d && !viewingOpen ? (d.endedAt ?? d.startedAt) : new Date())}
        aria-label={S.day.addFood}
      >
        <IconPlus /> {S.day.addFood}
      </Button>

      {picking ? (
        <Sheet title={S.day.addFood} onClose={closePicker}>
          {foods.error ? (
            <p className="empty">{S.common.error}</p>
          ) : foods.loading ? (
            <div className="spinner" />
          ) : (
            <FoodPicker
              foods={foods.data ?? []}
              defaultTime={picking}
              onAdd={onAdd}
              onCreateFood={() => navigate('/foods/new')}
            />
          )}
        </Sheet>
      ) : null}

      {editing && d ? (
        <Sheet title={S.entry.edit} onClose={closeEditor}>
          <EntryEditor
            entry={editing}
            onSave={async (c) => {
              await updateEntry(uid, d.id, editing, c)
              setEditing(null)
            }}
            onDelete={async () => {
              await deleteEntry(uid, d.id, editing)
              setEditing(null)
            }}
          />
        </Sheet>
      ) : null}
    </main>
  )
}
