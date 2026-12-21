import { limit, orderBy, query } from 'firebase/firestore'
import { sortFoods, type Day, type Entry, type Food, type Profile } from '../../domain'
import { toDay, toEntry, toFood, toProfile } from '../mappers'
import { dayRef, daysCol, entriesCol, foodsCol, profileRef } from '../paths'
import { useDoc, useQuery, type Loadable } from './useSnapshot'

export function useProfile(uid: string): Loadable<Profile> {
  return useDoc(profileRef(uid), toProfile, uid)
}

export function useFoods(uid: string): Loadable<Food[]> {
  // No server-side order: two orderBy fields would need a composite index (see domain/foods.ts).
  return useQuery(foodsCol(uid), (snap) => sortFoods(snap.docs.map(toFood)), uid)
}

/** Newest first. */
export function useDays(uid: string, max = 60): Loadable<Day[]> {
  return useQuery(
    query(daysCol(uid), orderBy('startedAt', 'desc'), limit(max)),
    (snap) => snap.docs.map(toDay),
    `${uid}/${max}`,
  )
}

export function useDay(uid: string, dayId: string | null): Loadable<Day> {
  return useDoc(dayId ? dayRef(uid, dayId) : null, toDay, dayId && `${uid}/${dayId}`)
}

export function useEntries(uid: string, dayId: string | null): Loadable<Entry[]> {
  return useQuery(
    dayId ? query(entriesCol(uid, dayId), orderBy('eatenAt')) : null,
    (snap) => snap.docs.map(toEntry),
    dayId && `${uid}/${dayId}/entries`,
  )
}
