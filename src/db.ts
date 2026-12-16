import Dexie, { type EntityTable } from 'dexie'

/** The person using the app. Only what's needed for insight; a nickname is fine. */
export interface Profile {
  id: 'me'
  name: string
  /** Birth year and month instead of a full birth date, so age can be worked out. */
  birthYear: number
  birthMonth: number // 1-12
  gender: string
  createdAt: string
}

/** One recorded argument or conflict. Answers to the six survey questions plus notes. */
export interface Conflict {
  id?: number
  /** Local date the argument happened, YYYY-MM-DD. */
  date: string
  topics: string[]
  withWhom: string
  startedBy: 'me' | 'other' | 'both' | 'unsure'
  triggers: string[]
  resolved: boolean | null
  happyWithOutcome: boolean | null
  otherSatisfied: boolean | null
  endings: string[]
  notes: string
  createdAt: string
  updatedAt: string
}

export const db = new Dexie('conflict-tracker') as Dexie & {
  profile: EntityTable<Profile, 'id'>
  conflicts: EntityTable<Conflict, 'id'>
}

db.version(1).stores({
  profile: 'id',
  conflicts: '++id, date, withWhom, *topics, *triggers',
})

/** Ask the browser not to clear our data when the device is low on space. */
export async function requestPersistentStorage(): Promise<boolean> {
  if (!navigator.storage?.persist) return false
  if (await navigator.storage.persisted()) return true
  return navigator.storage.persist()
}
