import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { proteinDensity } from '../domain'
import { useAuth, useFoods } from '../data'
import { Button } from '../ui/components/Button'
import { Input } from '../ui/components/Field'
import { matchesFood } from '../ui/foodSearch'
import { IconPlus } from '../ui/components/Icons'
import { fmtGrams, fmtKcal } from '../ui/format'
import { S } from '../ui/strings'
import s from '../ui/components/FoodPicker.module.css'

export function FoodsPage() {
  const { user } = useAuth()
  const foods = useFoods(user!.uid)
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const groups = useMemo(() => {
    const m = new Map<string, NonNullable<typeof foods.data>>()
    for (const f of (foods.data ?? []).filter((f) => matchesFood(f, q)))
      m.set(f.kind, [...(m.get(f.kind) ?? []), f])
    return [...m.entries()]
  }, [foods.data, q])

  return (
    <main className="page">
      <header className="page-head">
        <h1 className="h1">{S.foods.title}</h1>
        <Button variant="primary" small onClick={() => navigate('/foods/new')}>
          <IconPlus /> {S.foods.new}
        </Button>
      </header>
      <Input
        placeholder={S.foods.search}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        inputMode="search"
      />
      {foods.loading ? <div className="spinner" /> : null}
      {foods.error ? <p className="empty">{S.common.error}</p> : null}
      {foods.data && foods.data.length === 0 ? <p className="empty">{S.foods.empty}</p> : null}
      {foods.data && foods.data.length > 0 && groups.length === 0 ? (
        <p className="empty">{S.foods.noMatch}</p>
      ) : null}
      {groups.map(([kind, items]) => (
        <section key={kind} className="card" style={{ padding: '8px 10px' }}>
          <div className={s.group}>{kind}</div>
          {items.map((f) => (
            <Link
              key={f.id}
              to={`/foods/${f.id}`}
              className={s.item}
              style={{ textDecoration: 'none' }}
            >
              <span>
                <span className={s.name}>{f.subkind}</span>
                {f.isAlcohol ? <span className="swatch alcohol" style={{ marginLeft: 8 }} /> : null}
              </span>
              <span className={s.meta}>
                {fmtKcal(f.macros.kcal)} kcal · {fmtGrams(f.macros.protein)} g ·{' '}
                {fmtGrams(proteinDensity(f.macros))} g/100
                <span className="faint">
                  {' '}
                  / {f.per.amount} {f.per.unit}
                </span>
              </span>
            </Link>
          ))}
        </section>
      ))}
    </main>
  )
}
