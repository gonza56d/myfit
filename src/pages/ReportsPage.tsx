import { useMemo, useState } from 'react'
import { useNow } from '../ui/useNow'
import { buildReport, rangeFor, REPORT_DAYS, summarize, type ReportKind } from '../domain'
import { useAuth, useDays } from '../data'
import { Button } from '../ui/components/Button'
import { DayChart, ReportTable } from '../ui/components/DayChart'
import { Segment } from '../ui/components/Field'
import { IconChevronLeft, IconChevronRight } from '../ui/components/Icons'
import { fmtDateShort, fmtGrams, fmtKcal } from '../ui/format'
import { S } from '../ui/strings'

export function ReportsPage() {
  const { user } = useAuth()
  const days = useDays(user!.uid, 120)
  const [kind, setKind] = useState<ReportKind>('week')
  const [offset, setOffset] = useState(0)
  const now = useNow(60_000)
  const range = useMemo(() => rangeFor(kind, offset, now), [kind, offset, now])
  const points = useMemo(() => buildReport(days.data ?? [], range), [days.data, range])
  const sum = useMemo(() => summarize(points), [points])
  const to = new Date(range.to.getTime() - 1)

  return (
    <main className="page">
      <header className="page-head">
        <h1 className="h1">{S.reports.title}</h1>
        <Segment
          value={kind}
          onChange={(k) => {
            setKind(k)
            setOffset(0)
          }}
          ariaLabel="period"
          options={[
            { value: 'week', label: S.reports.week },
            { value: 'month', label: S.reports.month },
          ]}
        />
      </header>
      <div className="spread">
        <Button
          variant="subtle"
          icon
          aria-label={S.reports.previous}
          onClick={() => setOffset(offset + 1)}
        >
          <IconChevronLeft />
        </Button>
        <span className="muted nums">
          {fmtDateShort(range.from)} – {fmtDateShort(to)} · {S.reports.days(sum.days)}
        </span>
        <Button
          variant="subtle"
          icon
          aria-label={S.reports.next}
          disabled={offset === 0}
          onClick={() => setOffset(offset - 1)}
        >
          <IconChevronRight />
        </Button>
      </div>

      {days.loading ? <div className="spinner" /> : null}

      <section
        className="card"
        style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}
      >
        <Tile label={S.reports.avgKcal} value={fmtKcal(sum.avgKcal)} />
        <Tile label={S.reports.avgProtein} value={`${fmtGrams(sum.avgProtein)} g`} />
        <Tile
          label={S.reports.alcoholKcal}
          value={fmtKcal(sum.totalAlcoholKcal)}
          swatch="alcohol"
        />
        <Tile
          label={S.reports.daysOver}
          value={`${sum.daysOverKcal}/${sum.days}`}
          tone={sum.daysOverKcal > 0 ? 'bad' : ''}
        />
        <Tile
          label={S.reports.proteinMet}
          value={`${sum.daysProteinMet}/${sum.days}`}
          tone={sum.days > 0 && sum.daysProteinMet === sum.days ? 'good' : ''}
        />
        <Tile
          label={`${S.reports.gym} · ${S.reports.bike}`}
          value={`${sum.gymSessions} · ${sum.bikeRides}`}
        />
      </section>

      {points.length === 0 && !days.loading ? <p className="empty">{S.reports.noData}</p> : null}

      {points.length > 0 ? (
        <>
          <section className="card">
            <DayChart
              points={points}
              metric="kcal"
              slots={REPORT_DAYS[kind]}
              rangeFrom={range.from}
              title={S.reports.kcalChart}
            />
          </section>
          <section className="card">
            <DayChart
              points={points}
              metric="protein"
              slots={REPORT_DAYS[kind]}
              rangeFrom={range.from}
              title={S.reports.proteinChart}
            />
          </section>
          <section className="card">
            <ReportTable points={points} />
          </section>
        </>
      ) : null}
    </main>
  )
}

function Tile({
  label,
  value,
  tone = '',
  swatch,
}: {
  label: string
  value: string
  tone?: string
  swatch?: 'alcohol'
}) {
  return (
    <div>
      <div className="faint small">
        {swatch ? <span className={`swatch ${swatch}`} /> : null}
        {label}
      </div>
      <div className={`h1 ${tone}`} style={{ fontSize: 22 }}>
        {value}
      </div>
    </div>
  )
}
