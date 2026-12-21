import { doc, getDoc, serverTimestamp, setDoc, Timestamp, writeBatch } from 'firebase/firestore'
import { DEFAULT_OBJECTIVES, emptyTotals, type Objectives } from '../domain'
import { db } from './firebase'
import { dayRef, daysCol, profileRef } from './paths'

/** Creates the profile document on first sign-in; leaves an existing one untouched. */
export async function ensureProfile(uid: string): Promise<void> {
  const snap = await getDoc(profileRef(uid))
  if (snap.exists()) return
  await setDoc(profileRef(uid), {
    objectives: DEFAULT_OBJECTIVES,
    openDayId: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

/** Changes the objectives; the open day (if any) snapshots the new values too. */
export async function setObjectives(
  uid: string,
  objectives: Objectives,
  openDayId: string | null,
): Promise<void> {
  const batch = writeBatch(db)
  batch.update(profileRef(uid), { objectives, updatedAt: serverTimestamp() })
  if (openDayId) batch.update(dayRef(uid, openDayId), { objectives, updatedAt: serverTimestamp() })
  await batch.commit()
}

/** Closes the open day (if any) and opens a new one starting now. Returns the new day id. */
export async function startNewDay(
  uid: string,
  openDayId: string | null,
  objectives: Objectives,
  now = new Date(),
): Promise<string> {
  const newRef = doc(daysCol(uid))
  const batch = writeBatch(db)
  if (openDayId) {
    batch.update(dayRef(uid, openDayId), {
      endedAt: Timestamp.fromDate(now),
      updatedAt: serverTimestamp(),
    })
  }
  batch.set(newRef, {
    startedAt: Timestamp.fromDate(now),
    endedAt: null,
    objectives,
    totals: emptyTotals(),
    entryCount: 0,
    activities: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  batch.update(profileRef(uid), { openDayId: newRef.id, updatedAt: serverTimestamp() })
  await batch.commit()
  return newRef.id
}

/** Ends the open day without starting another one. */
export async function closeDay(uid: string, dayId: string, now = new Date()): Promise<void> {
  const batch = writeBatch(db)
  batch.update(dayRef(uid, dayId), {
    endedAt: Timestamp.fromDate(now),
    updatedAt: serverTimestamp(),
  })
  batch.update(profileRef(uid), { openDayId: null, updatedAt: serverTimestamp() })
  await batch.commit()
}

/** Re-opens a closed day (only valid when no day is open). */
export async function reopenDay(uid: string, dayId: string): Promise<void> {
  const batch = writeBatch(db)
  batch.update(dayRef(uid, dayId), { endedAt: null, updatedAt: serverTimestamp() })
  batch.update(profileRef(uid), { openDayId: dayId, updatedAt: serverTimestamp() })
  await batch.commit()
}
