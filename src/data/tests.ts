/** Monthly fitness tests. Relative targets compare with your first test. */
export interface TestDef {
  key: 'wallSit' | 'balanceLeft' | 'balanceRight' | 'longJump' | 'squatJumps' | 'plank' | 'run' | 'rhr'
  name: string
  unit: string
  input: 'number' | 'time'
  target: (first?: number) => number | undefined
  targetText: string
  lowerIsBetter?: boolean
  jump?: boolean
}

export const TESTS: TestDef[] = [
  { key: 'wallSit', name: 'Wall sit', unit: ' s', input: 'number', target: () => 120, targetText: '120 s' },
  { key: 'balanceLeft', name: 'Balance, eyes closed, left', unit: ' s', input: 'number', target: () => 30, targetText: '30 s' },
  { key: 'balanceRight', name: 'Balance, eyes closed, right', unit: ' s', input: 'number', target: () => 30, targetText: '30 s' },
  { key: 'longJump', name: 'Standing long jump, best of 3', unit: ' cm', input: 'number', target: (f) => (f ? f + 15 : undefined), targetText: '+15 cm on your first test', jump: true },
  { key: 'squatJumps', name: 'Squat jumps in 30 s', unit: '', input: 'number', target: (f) => (f ? Math.ceil(f * 1.2) : undefined), targetText: '+20% on your first test', jump: true },
  { key: 'plank', name: 'Plank', unit: ' s', input: 'number', target: () => 120, targetText: '120 s' },
  { key: 'run', name: '2.4 km walk or run', unit: '', input: 'time', target: (f) => (f ? Math.round(f * 0.9) : undefined), targetText: '10% faster than your first test', lowerIsBetter: true },
  { key: 'rhr', name: 'Resting heart rate', unit: ' bpm', input: 'number', target: (f) => (f ? f - 4 : undefined), targetText: '3 to 5 bpm lower', lowerIsBetter: true },
]
