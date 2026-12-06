import type { Exercise } from './types'

/**
 * Exercise library. `measure` is the December default; phases scale it.
 * `kneeFriendly` names the easier variant used while Knee caution is on,
 * or after knee pain above 3 was logged for the exercise.
 */
export const EXERCISES: Exercise[] = [
  // Warm-up
  { id: 'march', name: 'March on the spot', category: 'warm-up', animation: 'march', cue: 'Tall posture, drive the knees, swing the arms.', measure: { kind: 'time', seconds: 120 } },
  { id: 'jog-on-spot', name: 'Jog on the spot', category: 'warm-up', animation: 'march', cue: 'Light and quiet on the balls of the feet.', measure: { kind: 'time', seconds: 120 }, kneeFriendly: 'march' },
  { id: 'leg-swings', name: 'Leg swings', category: 'warm-up', animation: 'leg-swing', cue: 'Hold a wall. Relaxed swings, front to back, growing bigger.', measure: { kind: 'reps', reps: 10, perSide: true } },
  { id: 'warm-squat', name: 'Easy squats', category: 'warm-up', animation: 'box-squat', cue: 'Half range to start. Knees track over the toes.', measure: { kind: 'reps', reps: 10 }, kneeFriendly: 'box-squat' },

  // Trial phase, light strength
  { id: 'box-squat', name: 'Box squat to chair', category: 'strength', animation: 'box-squat', cue: 'Sit back until you just touch the chair, then stand tall. Knees follow the toes.', measure: { kind: 'reps', reps: 10 } },
  { id: 'glute-bridge', name: 'Glute bridge', category: 'strength', animation: 'glute-bridge', cue: 'Squeeze the glutes and lift until knees, hips and shoulders form a line. Ribs down.', measure: { kind: 'reps', reps: 12 } },
  { id: 'side-leg-raise', name: 'Side-lying leg raise', category: 'strength', animation: 'side-leg-raise', cue: 'Toes point forward, lift slowly, lower for three counts.', measure: { kind: 'reps', reps: 10, perSide: true } },
  { id: 'pillow-squeeze', name: 'Pillow squeeze', category: 'strength', animation: 'pillow-squeeze', cue: 'Lying with knees bent, squeeze a pillow between the knees for five seconds.', measure: { kind: 'reps', reps: 10, holdSeconds: 5 } },
  { id: 'straight-leg-raise', name: 'Straight-leg raise', category: 'strength', animation: 'straight-leg-raise', cue: 'Other knee bent. Tighten the thigh, lift to knee height, lower slowly.', measure: { kind: 'reps', reps: 10, perSide: true } },
  { id: 'calf-raise-2', name: 'Two-leg calf raise', category: 'ankle', animation: 'calf-raise', cue: 'Rise high onto the big toes, pause, lower for three counts.', measure: { kind: 'reps', reps: 15 } },
  { id: 'dead-bug', name: 'Dead bug', category: 'core', animation: 'dead-bug', cue: 'Lower back pressed into the floor. Opposite arm and leg reach away slowly.', measure: { kind: 'reps', reps: 8, perSide: true } },

  // Workout A, strength
  { id: 'squat', name: 'Squat, skating stance', category: 'strength', animation: 'squat', cue: 'Feet hip-width, chest proud, knees over the toes. Down to a comfortable depth.', measure: { kind: 'reps', reps: 15 }, kneeFriendly: 'box-squat' },
  { id: 'split-squat', name: 'Bulgarian split squat', category: 'strength', animation: 'split-squat', cue: 'Back foot on a chair. Drop straight down, front knee stays over the foot.', measure: { kind: 'reps', reps: 8, perSide: true }, kneeFriendly: 'split-squat-static', kneeLoad: true },
  { id: 'split-squat-static', name: 'Supported split squat', category: 'strength', animation: 'split-squat-static', cue: 'Both feet on the floor, hand on a wall. Small range, no pain.', measure: { kind: 'reps', reps: 8, perSide: true } },
  { id: 'lateral-lunge', name: 'Lateral lunge', category: 'strength', animation: 'lateral-lunge', cue: 'Step wide, sit into one hip, the other leg stays long.', measure: { kind: 'reps', reps: 10, perSide: true }, kneeFriendly: 'side-leg-raise' },
  { id: 'single-leg-bridge', name: 'Single-leg glute bridge', category: 'strength', animation: 'single-leg-bridge', cue: 'One foot down, other leg long. Hips stay level.', measure: { kind: 'reps', reps: 12, perSide: true }, kneeFriendly: 'glute-bridge', kneeLoad: true },
  { id: 'wall-sit', name: 'Wall sit', category: 'strength', animation: 'wall-sit', cue: 'Back flat on the wall, knees above the ankles. Breathe.', measure: { kind: 'time', seconds: 45 }, kneeFriendly: 'wall-sit-high' },
  { id: 'wall-sit-high', name: 'High wall sit', category: 'strength', animation: 'wall-sit-high', cue: 'Only a shallow bend. Stop well before any knee pain.', measure: { kind: 'time', seconds: 30 } },
  { id: 'plank', name: 'Plank', category: 'core', animation: 'plank', cue: 'Elbows under the shoulders, one straight line from head to heels.', measure: { kind: 'time', seconds: 45 } },
  { id: 'side-plank', name: 'Side plank', category: 'core', animation: 'side-plank', cue: 'Hips high, body in one line. Knees down to make it easier.', measure: { kind: 'time', seconds: 30, perSide: true } },

  // Workout B, power and balance
  { id: 'squat-jump', name: 'Squat jump, soft landing', category: 'power', animation: 'squat-jump', cue: 'Jump tall, land quietly through the whole foot, knees soft.', measure: { kind: 'reps', reps: 8 }, kneeFriendly: 'tempo-squat', jump: true },
  { id: 'tempo-squat', name: 'Tempo box squat', category: 'strength', animation: 'box-squat', cue: 'Three counts down to the chair, stand up briskly. No jump.', measure: { kind: 'reps', reps: 8 } },
  { id: 'skater-jump', name: 'Skater jump, 1 s hold', category: 'power', animation: 'skater-jump', cue: 'Bound sideways, land on one leg and hold for a second.', measure: { kind: 'reps', reps: 10, perSide: true }, kneeFriendly: 'skater-step', jump: true },
  { id: 'skater-step', name: 'Skater step and hold', category: 'balance', animation: 'skater-step', cue: 'Step wide to one side, balance on that leg for two seconds.', measure: { kind: 'reps', reps: 10, perSide: true } },
  { id: 'tuck-jump', name: 'Tuck jump or step jump', category: 'power', animation: 'tuck-jump', cue: 'Explode up, knees to chest, land soft and reset.', measure: { kind: 'reps', reps: 6 }, kneeFriendly: 'step-up', jump: true },
  { id: 'step-up', name: 'Step-up, low step', category: 'strength', animation: 'step-up', cue: 'Whole foot on the step, push through the heel, control the way down.', measure: { kind: 'reps', reps: 6, perSide: true } },
  { id: 'balance-eyes-closed', name: 'Single-leg balance, eyes closed', category: 'balance', animation: 'balance', cue: 'Near a wall. Soft knee, tall posture, eyes closed when steady.', measure: { kind: 'time', seconds: 30, perSide: true } },
  { id: 'calf-raise-1', name: 'Single-leg calf raise on a step', category: 'ankle', animation: 'calf-raise', cue: 'Heel drops below the step, rise all the way up.', measure: { kind: 'reps', reps: 15, perSide: true }, kneeFriendly: 'calf-raise-2' },
  { id: 'ankle-alphabet', name: 'Ankle alphabet', category: 'ankle', animation: 'ankle-alphabet', cue: 'Draw the letters A to Z with the big toe. Move from the ankle only.', measure: { kind: 'time', seconds: 60, perSide: true } },
  { id: 'hollow-hold', name: 'Hollow hold', category: 'core', animation: 'hollow-hold', cue: 'Lower back down, shoulders and legs just off the floor. Bend the knees to ease it.', measure: { kind: 'time', seconds: 30 } },

  // Mobility, right side held twice as long
  { id: 'hip-flexor', name: 'Hip flexor stretch', category: 'mobility', animation: 'hip-flexor', cue: 'Half-kneeling, tuck the pelvis under and squeeze the back glute. Small forward shift.', measure: { kind: 'time', seconds: 45, perSide: true, rightSeconds: 90 } },
  { id: 'frog', name: 'Adductor frog stretch', category: 'mobility', animation: 'frog', cue: 'On all fours with knees wide. Rock the hips back gently.', measure: { kind: 'time', seconds: 45 } },
  { id: 'figure-4', name: 'Figure-4 stretch', category: 'mobility', animation: 'figure-4', cue: 'On your back, ankle over the opposite knee, pull the thigh in.', measure: { kind: 'time', seconds: 45, perSide: true, rightSeconds: 90 } },
  { id: 'cat-cow', name: "Cat-cow and child's pose", category: 'mobility', animation: 'cat-cow', cue: 'Slow cat-cow with the breath, then sink back into child’s pose.', measure: { kind: 'time', seconds: 60 } },
  { id: 'hamstring-towel', name: 'Hamstring stretch with towel', category: 'mobility', animation: 'hamstring-towel', cue: 'On your back, towel round the foot, leg straight. Ease it towards you.', measure: { kind: 'time', seconds: 45, perSide: true, rightSeconds: 90 } },
  { id: 'quad-stretch', name: 'Standing quad stretch', category: 'mobility', animation: 'quad-stretch', cue: 'Hold a wall, heel to glute, knees together, hips tucked.', measure: { kind: 'time', seconds: 45, perSide: true, rightSeconds: 90 } },
]

export const EX: Record<string, Exercise> = Object.fromEntries(EXERCISES.map((e) => [e.id, e]))
