import { readFileSync } from 'node:fs'
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc } from 'firebase/firestore'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'

let env: RulesTestEnvironment

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-myfit',
    firestore: {
      rules: readFileSync('firestore.rules', 'utf8'),
      host: process.env.FIRESTORE_EMULATOR_HOST?.split(':')[0] ?? '127.0.0.1',
      port: Number(process.env.FIRESTORE_EMULATOR_HOST?.split(':')[1] ?? 8080),
    },
  })
})

beforeEach(() => env.clearFirestore())
afterAll(() => env.cleanup())

const alice = () => env.authenticatedContext('alice').firestore()
const bob = () => env.authenticatedContext('bob').firestore()
const anon = () => env.unauthenticatedContext().firestore()

describe('ownership: users/{uid}/**', () => {
  it('lets a user write and read their own profile, foods, days and entries', async () => {
    const db = alice()
    await assertSucceeds(
      setDoc(doc(db, 'users/alice'), { objectives: { kcal: 2100, protein: 155 } }),
    )
    await assertSucceeds(
      setDoc(doc(db, 'users/alice/foods/f1'), { kind: 'Pollo', subkind: 'Pechuga' }),
    )
    await assertSucceeds(setDoc(doc(db, 'users/alice/days/d1'), { startedAt: new Date() }))
    await assertSucceeds(setDoc(doc(db, 'users/alice/days/d1/entries/e1'), { kcal: 100 }))
    await assertSucceeds(getDoc(doc(db, 'users/alice/foods/f1')))
    await assertSucceeds(getDocs(collection(db, 'users/alice/days/d1/entries')))
  })

  it('denies another signed-in user any read or write of that subtree', async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'users/alice/foods/f1'), { kind: 'Pollo' })
    })
    const db = bob()
    await assertFails(getDoc(doc(db, 'users/alice/foods/f1')))
    await assertFails(getDocs(collection(db, 'users/alice/foods')))
    await assertFails(setDoc(doc(db, 'users/alice/foods/f2'), { kind: 'x' }))
    await assertFails(setDoc(doc(db, 'users/alice'), { objectives: { kcal: 1 } }))
  })

  it('denies unauthenticated access entirely', async () => {
    const db = anon()
    await assertFails(getDoc(doc(db, 'users/alice')))
    await assertFails(setDoc(doc(db, 'users/alice/foods/f1'), { kind: 'x' }))
  })

  it('never lets a profile document be deleted', async () => {
    const db = alice()
    await assertSucceeds(
      setDoc(doc(db, 'users/alice'), { objectives: { kcal: 2100, protein: 155 } }),
    )
    await assertFails(deleteDoc(doc(db, 'users/alice')))
  })

  it('denies everything outside users/', async () => {
    const db = alice()
    await assertFails(setDoc(doc(db, 'foods/global'), { kind: 'x' }))
    await assertFails(getDocs(collection(db, 'users')))
  })
})
