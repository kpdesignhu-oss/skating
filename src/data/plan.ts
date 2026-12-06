import type { PhaseRule, SessionTemplate } from './types'

/** Session templates. Sets and reps here are December defaults; phases scale them. */
export const SESSIONS: Record<string, SessionTemplate> = {
  mobility: {
    id: 'mobility', kind: 'mobility', title: 'Daily mobility', short: 'Mobility', key: false, minutes: [10, 11],
    summary: 'Right side held twice as long as the left.',
    rounds: 1,
    items: [{ exercise: 'hip-flexor' }, { exercise: 'frog' }, { exercise: 'figure-4' }, { exercise: 'cat-cow' }, { exercise: 'hamstring-towel' }, { exercise: 'quad-stretch' }],
  },
  'light-strength': {
    id: 'light-strength', kind: 'workout', title: 'Light strength', short: 'Strength', key: true, minutes: [25, 30],
    summary: 'Knee-friendly base. Two rounds, no jumps, no deep squats.',
    rounds: 2, warmUp: true,
    items: [
      { exercise: 'box-squat' },
      { exercise: 'glute-bridge' },
      { exercise: 'side-leg-raise' },
      { exercise: 'pillow-squeeze' },
      { exercise: 'straight-leg-raise' },
      { exercise: 'calf-raise-2' },
      { exercise: 'dead-bug' },
    ],
  },
  'workout-a': {
    id: 'workout-a', kind: 'workout', title: 'Workout A: Strength', short: 'Strength A', key: true, minutes: [35, 45],
    summary: 'Legs and trunk for long pushes and solid slides.',
    rounds: 3, warmUp: true,
    items: [
      { exercise: 'squat' },
      { exercise: 'split-squat' },
      { exercise: 'lateral-lunge' },
      { exercise: 'single-leg-bridge' },
      { exercise: 'wall-sit' },
      { exercise: 'plank' },
      { exercise: 'side-plank' },
    ],
  },
  'workout-b': {
    id: 'workout-b', kind: 'workout', title: 'Workout B: Power and balance', short: 'Power B', key: true, minutes: [35, 45],
    summary: 'Springy legs and stable ankles for hops and landings.',
    rounds: 3, warmUp: true,
    items: [
      { exercise: 'squat-jump' },
      { exercise: 'skater-jump' },
      { exercise: 'tuck-jump' },
      { exercise: 'balance-eyes-closed' },
      { exercise: 'calf-raise-1' },
      { exercise: 'ankle-alphabet' },
      { exercise: 'dead-bug', measure: { kind: 'reps', reps: 10, perSide: true } },
      { exercise: 'hollow-hold' },
    ],
  },
  ice: {
    id: 'ice', kind: 'ice', title: 'Ice skating', short: 'Ice', key: true, minutes: [60, 90],
    summary: 'Tick each block, then log your total time on the ice.',
    blocks: [
      { id: 'free', label: 'Free skate', minutes: 15 },
      { id: 'edges', label: 'Edge work and crossovers', minutes: 15 },
      { id: 'stops', label: 'Stops: T-stop, hockey stop', minutes: 10 },
      { id: 'hops', label: 'Small hops and one-foot glides', minutes: 10 },
      { id: 'tempo', label: 'Tempo laps', minutes: 15 },
    ],
  },
  'ice-trial': {
    id: 'ice-trial', kind: 'ice', title: 'Ice skating', short: 'Ice', key: true, minutes: [45, 60],
    summary: 'Easy first sessions. No hops yet: keep both blades on the ice.',
    blocks: [
      { id: 'free', label: 'Free skate, find your balance', minutes: 15 },
      { id: 'edges', label: 'Edge work and gentle crossovers', minutes: 15 },
      { id: 'stops', label: 'Stops: snowplough, T-stop', minutes: 10 },
      { id: 'glides', label: 'Two-foot and short one-foot glides', minutes: 10 },
    ],
  },
  walk: {
    id: 'walk', kind: 'cardio', title: 'Brisk walk', short: 'Walk', key: true, minutes: [30, 40],
    summary: 'Pace where you can talk but not sing.',
  },
  cardio: {
    id: 'cardio', kind: 'cardio', title: 'Zone 2 cardio', short: 'Cardio', key: true, minutes: [40, 60],
    summary: 'Walk, run or bike at an easy, conversational pace.',
  },
  intervals: {
    id: 'intervals', kind: 'cardio', title: 'Intervals, 6 × 1 min', short: 'Intervals', key: true, minutes: [30, 35],
    summary: '10 min easy, then 6 × 1 min hard with 2 min easy between, 10 min easy.',
  },
  test: {
    id: 'test', kind: 'test', title: 'Monthly fitness test', short: 'Test', key: true, minutes: [40, 50],
    summary: 'Same order, same place, each month. Warm up first.',
  },
}

/**
 * Programme phases, applied automatically by date. Weekday 0 = Monday.
 * The trial phase runs first; the main plan starts after the trip.
 */
export const PHASES: PhaseRule[] = [
  {
    id: 'trial', label: 'Trial phase', from: '2026-12-07', to: '2026-12-20',
    focus: 'Build the habit and test the knee. No jumps, no deep squats.',
    changes: ['Daily 10-minute mobility', 'Tuesday light strength, 2 rounds', 'Thursday ice skating 45 to 60 min', 'Sunday brisk walk 30 to 40 min'],
    rounds: 2, repFactor: 1, jumps: 'none', cardioMinutes: [30, 40],
    week: { 1: ['light-strength'], 3: ['ice-trial'], 6: ['walk'] },
    daily: ['mobility'],
  },
  {
    id: 'trip', label: 'Trip and holidays', from: '2026-12-21', to: '2027-01-03',
    focus: 'Keep the mobility going if you can. Walk as much as you like.',
    changes: ['Mobility when possible', 'No planned sessions, nothing to catch up'],
    rounds: 1, repFactor: 1, jumps: 'none', cardioMinutes: [30, 40],
    week: {},
    daily: ['mobility'],
  },
  {
    id: 'january', label: 'January: strength', from: '2027-01-04', to: '2027-01-31',
    focus: 'Three rounds and more reps. Jumps swapped for low-impact versions.',
    changes: ['3 rounds', '+20% reps', 'Cardio 40 to 50 min', 'Jumps replaced with knee-friendly moves'],
    rounds: 3, repFactor: 1.2, jumps: 'none', cardioMinutes: [40, 50],
    week: { 1: ['workout-a'], 3: ['workout-b'], 5: ['ice'], 6: ['cardio'] },
    daily: ['mobility'],
  },
  {
    id: 'february', label: 'February: power', from: '2027-02-01', to: '2027-02-28',
    focus: 'Jumps come in at full intensity, only if the knee has been quiet.',
    changes: ['3 rounds', 'Jumps at full intensity if the knee allows', 'Tuck jumps added', 'Cardio 50 min plus one interval session'],
    rounds: 3, repFactor: 1.2, jumps: 'full', cardioMinutes: [50, 50],
    week: { 1: ['workout-a'], 2: ['intervals'], 3: ['workout-b'], 5: ['ice'], 6: ['cardio'] },
    daily: ['mobility'],
  },
  {
    id: 'march', label: 'March: transition', from: '2027-03-01', to: '2027-03-31',
    focus: 'Maintain strength, keep the jumps, get ready to roll.',
    changes: ['2 maintenance rounds', 'Jumps kept', 'Cardio 60 min', 'Final week unlocks your first inline session'],
    rounds: 2, repFactor: 1.2, jumps: 'full', cardioMinutes: [60, 60],
    week: { 1: ['workout-a'], 3: ['workout-b'], 5: ['ice'], 6: ['cardio'] },
    daily: ['mobility'],
  },
]

/** Main plan start (Monday), used for deload weeks: every 4th week from here. */
export const MAIN_START = '2027-01-04'

/** Ten-minute catch-up added to the next session when a planned one is missed. */
export const CATCH_UP: SessionTemplate = {
  id: 'catch-up', kind: 'catch-up', title: 'Catch-up', short: 'Catch-up', key: false, minutes: [10, 10],
  summary: 'A short top-up for a missed session.', rounds: 2,
  items: [{ exercise: 'wall-sit', measure: { kind: 'time', seconds: 30 } }, { exercise: 'squat', measure: { kind: 'reps', reps: 10 } }, { exercise: 'plank', measure: { kind: 'time', seconds: 30 } }],
}

export const WARM_UP = [
  { exercise: 'jog-on-spot' },
  { exercise: 'leg-swings' },
  { exercise: 'warm-squat' },
]
