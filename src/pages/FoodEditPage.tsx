import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router'
import { addFood, deleteFood, updateFood, useAuth, useFoods } from '../data'
import { Button } from '../ui/components/Button'
import { FoodForm } from '../ui/components/FoodForm'
import { IconChevronLeft } from '../ui/components/Icons'
import { S } from '../ui/strings'

export function FoodEditPage() {
  const { user } = useAuth()
  const uid = user!.uid
  const { foodId } = useParams()
  const navigate = useNavigate()
  const foods = useFoods(uid)
  const food = foodId ? foods.data?.find((f) => f.id === foodId) : undefined
  const kinds = useMemo(
    () => [...new Set((foods.data ?? []).map((f) => f.kind))].sort(),
    [foods.data],
  )

  if (foodId && foods.loading)
    return (
      <main className="page">
        <div className="spinner" />
      </main>
    )

  return (
    <main className="page">
      <header className="page-head">
        <Button variant="subtle" icon aria-label={S.common.back} onClick={() => navigate(-1)}>
          <IconChevronLeft />
        </Button>
        <h1 className="h1" style={{ fontSize: 18 }}>
          {food ? S.foods.edit : S.foods.new}
        </h1>
        <span style={{ width: 44 }} />
      </header>
      <section className="card">
        <FoodForm
          key={food?.id ?? 'new'}
          initial={food}
          others={(foods.data ?? []).filter((f) => f.id !== food?.id)}
          kinds={kinds}
          onSubmit={async (input) => {
            if (food) await updateFood(uid, food.id, input)
            else await addFood(uid, input)
            navigate(-1)
          }}
          onDelete={
            food
              ? async () => {
                  await deleteFood(uid, food.id)
                  navigate('/foods', { replace: true })
                }
              : undefined
          }
        />
      </section>
    </main>
  )
}
