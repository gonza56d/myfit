import { useEffect, useState } from 'react'
import {
  onSnapshot,
  type DocumentReference,
  type DocumentSnapshot,
  type Query,
  type QuerySnapshot,
} from 'firebase/firestore'

export interface Loadable<T> {
  data: T | null
  loading: boolean
  error: Error | null
}

interface Got<T> {
  key: string
  data: T | null
  error: Error | null
}

function expose<T>(got: Got<T> | null, key: string | null): Loadable<T> {
  if (key === null) return { data: null, loading: false, error: null }
  if (!got || got.key !== key) return { data: null, loading: true, error: null }
  return { data: got.data, loading: false, error: got.error }
}

/** Live document. `ref` null → idle (data null, not loading). `key` identifies the target and restarts the listener. */
export function useDoc<T>(
  ref: DocumentReference | null,
  map: (snap: DocumentSnapshot) => T,
  key: string | null,
): Loadable<T> {
  const [got, setGot] = useState<Got<T> | null>(null)
  useEffect(() => {
    if (!ref || key === null) return
    return onSnapshot(
      ref,
      (snap) => setGot({ key, data: snap.exists() ? map(snap) : null, error: null }),
      (error) => setGot({ key, data: null, error }),
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return expose(got, key)
}

/** Live query. `query` null → idle. `key` identifies the target and restarts the listener. */
export function useQuery<T>(
  query: Query | null,
  map: (snap: QuerySnapshot) => T[],
  key: string | null,
): Loadable<T[]> {
  const [got, setGot] = useState<Got<T[]> | null>(null)
  useEffect(() => {
    if (!query || key === null) return
    return onSnapshot(
      query,
      (snap) => setGot({ key, data: map(snap), error: null }),
      (error) => setGot({ key, data: null, error }),
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return expose(got, key)
}
