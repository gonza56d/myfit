import { addDoc, deleteDoc, serverTimestamp, updateDoc } from 'firebase/firestore'
import { normaliseKind, type Food, type Macros, type Unit } from '../domain'
import { foodRef, foodsCol } from './paths'

export interface FoodInput {
  kind: string
  subkind: string
  per: { amount: number; unit: Unit }
  macros: Macros
  isAlcohol: boolean
}

function foodData(input: FoodInput) {
  return {
    kind: input.kind.trim(),
    subkind: input.subkind.trim(),
    kindKey: normaliseKind(input.kind),
    per: input.per,
    macros: input.macros,
    isAlcohol: input.isAlcohol,
    updatedAt: serverTimestamp(),
  }
}

export async function addFood(uid: string, input: FoodInput): Promise<string> {
  const ref = await addDoc(foodsCol(uid), { ...foodData(input), createdAt: serverTimestamp() })
  return ref.id
}

export async function updateFood(uid: string, foodId: string, input: FoodInput): Promise<void> {
  await updateDoc(foodRef(uid, foodId), foodData(input))
}

/** Deleting a food never touches past entries: they carry their own snapshot. */
export async function deleteFood(uid: string, foodId: string): Promise<void> {
  await deleteDoc(foodRef(uid, foodId))
}

export function foodLabel(f: Pick<Food, 'kind' | 'subkind'>): string {
  return f.subkind ? `${f.kind} · ${f.subkind}` : f.kind
}
