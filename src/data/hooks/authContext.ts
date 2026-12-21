import { createContext } from 'react'
import type { User } from 'firebase/auth'

export interface AuthState {
  user: User | null
  /** true until Firebase reports the initial auth state */
  loading: boolean
}

export const AuthContext = createContext<AuthState>({ user: null, loading: true })
