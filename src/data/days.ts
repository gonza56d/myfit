import { serverTimestamp, updateDoc } from 'firebase/firestore'
import type { Activity } from '../domain'
import { activityData } from './mappers'
import { dayRef } from './paths'

/** Replaces the day's activity list (a few items at most; read-modify-write from the loaded day). */
export async function setActivities(
  uid: string,
  dayId: string,
  activities: Activity[],
): Promise<void> {
  await updateDoc(dayRef(uid, dayId), {
    activities: activities.map(activityData),
    updatedAt: serverTimestamp(),
  })
}

export function newActivityId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}
