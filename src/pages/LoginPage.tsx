import { useState, type FormEvent } from 'react'
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from 'firebase/auth'
import { Navigate } from 'react-router'
import { auth, useAuth } from '../data'
import { Button } from '../ui/components/Button'
import { Field, Input } from '../ui/components/Field'
import { S } from '../ui/strings'

function describe(err: unknown): string {
  const code = (err as { code?: string })?.code ?? ''
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Wrong email or password.'
    case 'auth/email-already-in-use':
      return 'That email already has an account. Sign in instead.'
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.'
    case 'auth/invalid-email':
      return 'That email does not look right.'
    case 'auth/network-request-failed':
      return 'No connection. Try again when you are online.'
    default:
      return S.common.error
  }
}

export function LoginPage() {
  const { user, loading } = useAuth()
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  if (!loading && user) return <Navigate to="/" replace />

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setInfo('')
    setBusy(true)
    try {
      if (mode === 'in') await signInWithEmailAndPassword(auth, email.trim(), password)
      else await createUserWithEmailAndPassword(auth, email.trim(), password)
    } catch (err) {
      setError(describe(err))
    } finally {
      setBusy(false)
    }
  }

  async function reset() {
    setError('')
    try {
      await sendPasswordResetEmail(auth, email.trim())
      setInfo(S.auth.resetSent)
    } catch (err) {
      setError(describe(err))
    }
  }

  return (
    <main
      className="page"
      style={{ justifyContent: 'center', minHeight: '100dvh', paddingBottom: 24 }}
    >
      <div className="stack" style={{ gap: 6, marginBottom: 12 }}>
        <h1 className="h1" style={{ fontSize: 32 }}>
          {S.appName}
        </h1>
        <p className="muted">{S.auth.tagline}</p>
      </div>
      <form className="card stack" onSubmit={submit}>
        <Field label={S.auth.email}>
          <Input
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Field>
        <Field label={S.auth.password}>
          <Input
            type="password"
            autoComplete={mode === 'in' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
        </Field>
        {error ? <p className="bad small">{error}</p> : null}
        {info ? <p className="good small">{info}</p> : null}
        <Button variant="primary" block type="submit" disabled={busy}>
          {mode === 'in' ? S.auth.signIn : S.auth.createAccount}
        </Button>
        <Button variant="subtle" block onClick={() => setMode(mode === 'in' ? 'up' : 'in')}>
          {mode === 'in' ? S.auth.noAccount : S.auth.haveAccount}
        </Button>
        {mode === 'in' ? (
          <Button variant="subtle" block onClick={reset} disabled={!email.trim()}>
            {S.auth.forgot}
          </Button>
        ) : null}
      </form>
    </main>
  )
}
