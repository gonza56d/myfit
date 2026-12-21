import { collection, doc } from 'firebase/firestore'
import { db } from './firebase'

export const profileRef = (uid: string) => doc(db, 'users', uid)
export const foodsCol = (uid: string) => collection(db, 'users', uid, 'foods')
export const foodRef = (uid: string, foodId: string) => doc(db, 'users', uid, 'foods', foodId)
export const daysCol = (uid: string) => collection(db, 'users', uid, 'days')
export const dayRef = (uid: string, dayId: string) => doc(db, 'users', uid, 'days', dayId)
export const entriesCol = (uid: string, dayId: string) =>
  collection(db, 'users', uid, 'days', dayId, 'entries')
export const entryRef = (uid: string, dayId: string, entryId: string) =>
  doc(db, 'users', uid, 'days', dayId, 'entries', entryId)
