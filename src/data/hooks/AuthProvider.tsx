import { useEffect, useState, type ReactNode } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../firebase'
import { ensureProfile } from '../profile'
import { AuthContext, type AuthState } from './authContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, loading: true })
  useEffect(
    () =>
      onAuthStateChanged(auth, (user) => {
        if (user) void ensureProfile(user.uid).catch(() => undefined)
        setState({ user, loading: false })
      }),
    [],
  )
  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>
}
