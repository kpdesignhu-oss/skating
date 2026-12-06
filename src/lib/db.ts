import Dexie, { type Table } from 'dexie'
import type { Weekday } from '../data/types'

export interface ExerciseResult {
  exercise: string
  label: string
  target: string
  actual?: number
  unit: 'reps' | 's'
  skipped?: boolean
  pain?: number
}

export interface SessionLog {
  id?: number
  date: string
  sessionId: string
  kind: string
  title: string
  completedAt: string
  xp: number
  allSets: boolean
  rpe?: number
  note?: string
  minutes?: number
  distanceKm?: number
  cardioType?: string
  blocks?: string[]
  results?: ExerciseResult[]
  painMax?: number
  deload?: boolean
  /** This log included the catch-up block */
  catchUp?: boolean
}

export interface RestSwap { id?: number; date: string; sessionId: string }

export interface TestResult {
  id?: number
  date: string
  wallSit?: number
  balanceLeft?: number
  balanceRight?: number
  longJump?: number
  squatJumps?: number
  plank?: number
  run?: number // seconds for 2.4 km
  rhr?: number
}

export interface ExerciseState { exercise: string; easier?: boolean; factor?: number }

export interface Settings {
  id: 'main'
  kneeCaution: boolean
  restSeconds: number
  reminderTime: string
  reminders: boolean
  moves: Partial<Record<string, Weekday>>
  sound: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  id: 'main', kneeCaution: true, restSeconds: 45, reminderTime: '18:00', reminders: false, moves: {}, sound: true,
}

class GlideDB extends Dexie {
  logs!: Table<SessionLog, number>
  swaps!: Table<RestSwap, number>
  tests!: Table<TestResult, number>
  exState!: Table<ExerciseState, string>
  settings!: Table<Settings, string>
  constructor() {
    super('glide-lines-training')
    this.version(1).stores({
      logs: '++id, date, sessionId, kind',
      swaps: '++id, date, sessionId',
      tests: '++id, date',
      exState: 'exercise',
      settings: 'id',
    })
  }
}

export const db = new GlideDB()

export async function getSettings(): Promise<Settings> {
  return { ...DEFAULT_SETTINGS, ...((await db.settings.get('main')) ?? {}) }
}
export async function saveSettings(patch: Partial<Settings>) {
  const cur = await getSettings()
  await db.settings.put({ ...cur, ...patch, id: 'main' })
}

export async function exportAll() {
  return {
    app: 'glide-lines-training', version: 1, exportedAt: new Date().toISOString(),
    logs: await db.logs.toArray(), swaps: await db.swaps.toArray(), tests: await db.tests.toArray(),
    exState: await db.exState.toArray(), settings: await db.settings.toArray(),
  }
}

export async function importAll(data: Awaited<ReturnType<typeof exportAll>>) {
  if (data?.app !== 'glide-lines-training') throw new Error('This file is not a Glide Lines Training export.')
  await db.transaction('rw', [db.logs, db.swaps, db.tests, db.exState, db.settings], async () => {
    await Promise.all([db.logs.clear(), db.swaps.clear(), db.tests.clear(), db.exState.clear(), db.settings.clear()])
    await db.logs.bulkAdd(data.logs ?? [])
    await db.swaps.bulkAdd(data.swaps ?? [])
    await db.tests.bulkAdd(data.tests ?? [])
    await db.exState.bulkPut(data.exState ?? [])
    await db.settings.bulkPut(data.settings ?? [])
  })
}

export async function resetAll() {
  await db.delete()
  await db.open()
}
