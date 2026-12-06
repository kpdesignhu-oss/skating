/** XP values, levels and badge definitions. */
export const XP = { workout: 100, ice: 120, cardio: 60, test: 150, mobility: 30, 'catch-up': 20, bonus: 0.2 }

export const LEVELS = [
  { name: 'Rookie', xp: 0 },
  { name: 'Rolling', xp: 300 },
  { name: 'Carving', xp: 800 },
  { name: 'Sliding', xp: 1500 },
  { name: 'Jumping', xp: 2500 },
  { name: 'Street Glider', xp: 3800 },
  { name: 'City Cruiser', xp: 5500 },
  { name: 'Glide Master', xp: 7500 },
]

export interface BadgeDef { id: string; name: string; desc: string }

export const BADGES: BadgeDef[] = [
  { id: 'first', name: 'First Session', desc: 'Complete your first session.' },
  { id: 'mobility-7', name: 'Loose Hips', desc: 'Seven mobility sessions.' },
  { id: 'mobility-30', name: 'Bendy', desc: 'Thirty mobility sessions.' },
  { id: 'trial', name: 'Trial Complete', desc: 'Every planned session of the trial phase done or swapped.' },
  { id: 'first-ice', name: 'On the Ice', desc: 'Log your first ice session.' },
  { id: 'ice-10h', name: 'Ice Time 10 h', desc: 'Ten hours on the ice.' },
  { id: 'streak-4w', name: '4-Week Streak', desc: 'Four weeks in a row with every planned session done.' },
  { id: 'streak-10', name: 'Ten in a Row', desc: 'Ten planned sessions completed in a row.' },
  { id: 'full-sets', name: 'No Shortcuts', desc: 'Complete every set of a workout, five times.' },
  { id: 'iron-legs', name: 'Iron Legs', desc: 'Wall sit for 2 minutes in a test.' },
  { id: 'plank-2', name: 'Plank Rock', desc: 'Plank for 2 minutes in a test.' },
  { id: 'still', name: 'Still Waters', desc: '30 s single-leg balance, eyes closed, on both legs.' },
  { id: 'spring', name: 'Spring Loaded', desc: 'Beat your standing long jump personal best.' },
  { id: 'deload', name: 'Deload Discipline', desc: 'Complete a deload week as planned.' },
  { id: 'comeback', name: 'Comeback', desc: 'Train again after a missed week.' },
  { id: 'distance', name: 'Long Haul', desc: '50 km of logged cardio.' },
  { id: 'honest', name: 'Honest Logger', desc: 'Log knee pain and effort for twenty sessions.' },
  { id: 'ready', name: 'Ready to Roll', desc: 'Hit every March test target.' },
  { id: 'first-inline', name: 'First Inline Session', desc: 'Unlocked in the final week of March.' },
]
