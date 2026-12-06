/** Shared types for the training programme. Edit data files, not components. */

export type Side = 'left' | 'right'

export type Measure =
  | { kind: 'reps'; reps: number; perSide?: boolean; holdSeconds?: number }
  | { kind: 'time'; seconds: number; perSide?: boolean; rightSeconds?: number }

export type ExerciseCategory = 'warm-up' | 'strength' | 'power' | 'balance' | 'core' | 'mobility' | 'ankle'

export interface Exercise {
  id: string
  name: string
  cue: string
  category: ExerciseCategory
  /** Key into the animation library in poses.ts */
  animation: string
  measure: Measure
  /** Easier, knee-friendly alternative (exercise id) */
  kneeFriendly?: string
  /** True for anything with a flight phase or landing */
  jump?: boolean
  /** Loaded single-leg work or deep knee flexion */
  kneeLoad?: boolean
}

export interface SessionItem {
  exercise: string
  measure?: Measure
}

export type SessionKind = 'workout' | 'mobility' | 'ice' | 'cardio' | 'test' | 'catch-up'

export interface ChecklistBlock {
  id: string
  label: string
  minutes: number
}

export interface SessionTemplate {
  id: string
  kind: SessionKind
  title: string
  short: string
  summary: string
  rounds?: number
  warmUp?: boolean
  items?: SessionItem[]
  blocks?: ChecklistBlock[]
  minutes: [number, number]
  /** Counts towards streaks and penalties. Daily mobility does not. */
  key: boolean
}

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6 // 0 = Monday

export interface PhaseRule {
  id: string
  label: string
  from: string // yyyy-mm-dd inclusive
  to: string // yyyy-mm-dd inclusive
  focus: string
  changes: string[]
  rounds: number
  repFactor: number
  jumps: 'none' | 'half' | 'full'
  cardioMinutes: [number, number]
  week: Partial<Record<Weekday, string[]>>
  daily?: string[]
}
