import { useState, type FormEvent } from 'react'
import { signOut } from 'firebase/auth'
import { auth, setObjectives, useAuth, useProfile, usingEmulators } from '../data'
import { Button } from '../ui/components/Button'
import { Field, Input, Row } from '../ui/components/Field'
import { S } from '../ui/strings'

export function SettingsPage() {
  const { user } = useAuth()
  const uid = user!.uid
  const profile = useProfile(uid)
  const [edited, setEdited] = useState<{ kcal: string; protein: string } | null>(null)
  const [saved, setSaved] = useState(false)
  const kcal = edited?.kcal ?? (profile.data ? String(profile.data.objectives.kcal) : '')
  const protein = edited?.protein ?? (profile.data ? String(profile.data.objectives.protein) : '')
  const setKcal = (v: string) => setEdited({ kcal: v, protein })
  const setProtein = (v: string) => setEdited({ kcal, protein: v })

  const k = Number(kcal)
  const p = Number(protein)
  const valid = Number.isFinite(k) && k > 0 && Number.isFinite(p) && p > 0

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!valid) return
    await setObjectives(
      uid,
      { kcal: Math.round(k), protein: Math.round(p) },
      profile.data?.openDayId ?? null,
    )
    setEdited(null)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  return (
    <main className="page">
      <header className="page-head">
        <h1 className="h1">{S.settings.title}</h1>
      </header>
      <form className="card stack" onSubmit={save}>
        <h2 className="h2">{S.settings.objectives}</h2>
        <Row>
          <Field label={S.settings.kcal}>
            <Input
              type="number"
              inputMode="numeric"
              min={1}
              value={kcal}
              onChange={(e) => setKcal(e.target.value)}
            />
          </Field>
          <Field label={S.settings.protein}>
            <Input
              type="number"
              inputMode="numeric"
              min={1}
              value={protein}
              onChange={(e) => setProtein(e.target.value)}
            />
          </Field>
        </Row>
        <p className="faint small">{S.settings.objectivesHint}</p>
        <Button variant="primary" block type="submit" disabled={!valid}>
          {saved ? S.settings.saved : S.settings.save}
        </Button>
      </form>
      <section className="card stack">
        <h2 className="h2">{S.settings.account}</h2>
        <p className="muted">{user?.email}</p>
        <Button variant="ghost" block onClick={() => signOut(auth)}>
          {S.auth.signOut}
        </Button>
      </section>
      <section className="card stack">
        <h2 className="h2">{S.settings.about}</h2>
        <p className="faint small">{S.settings.install}</p>
        <p className="faint small">
          {S.settings.version} {__APP_VERSION__} ({__BUILD_ID__})
          {usingEmulators ? ` · ${S.settings.emulators}` : ''}
        </p>
      </section>
    </main>
  )
}
