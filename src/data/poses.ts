/**
 * Stick-figure animation library. Each animation is a list of keyframe poses.
 * Angles in degrees. Limbs: 0 = straight down, positive = towards the figure's front (right).
 * Torso: 0 = upright, positive = leaning forward, -90 = lying on the back (head to the left).
 * The anchor pins one joint to a fixed point so feet stay on the floor.
 * viewBox is 200 x 180 with the ground at y = 170.
 */

export type Joint = 'hip' | 'sh' | 'head' | 'kneeF' | 'ankleF' | 'kneeB' | 'ankleB' | 'toeF' | 'toeB' | 'elbF' | 'handF' | 'elbB' | 'handB'

export interface Pose {
  torso: number
  head?: number
  armF: [number, number]
  armB: [number, number]
  legF: [number, number]
  legB: [number, number]
  footF?: number
  footB?: number
  anchor: { joint: Joint; x: number; y: number }
}

export type Prop =
  | { type: 'chair'; x: number; y: number; w?: number }
  | { type: 'step'; x: number; y: number; w?: number }
  | { type: 'wall'; x: number }
  | { type: 'mat'; x: number; w?: number }
  | { type: 'pillow'; x: number; y: number }
  | { type: 'towel' }

export interface Animation {
  label: string
  duration: number
  frames: { at: number; pose: Pose }[]
  /** Frame shown when motion is reduced */
  still?: number
  props?: Prop[]
  highlight?: Joint[]
}

const FOOT = 166 // ankle height when standing

const stand: Pose = {
  torso: 0,
  armF: [6, 4],
  armB: [-6, -4],
  legF: [2, 2],
  legB: [-2, -2],
  anchor: { joint: 'ankleF', x: 104, y: FOOT },
}

export const ANIMATIONS: Record<string, Animation> = {
  stand: { label: 'Standing tall', duration: 2000, frames: [{ at: 0, pose: stand }] },

  'box-squat': {
    label: 'Sit back to the chair, then stand tall',
    duration: 3600,
    still: 1,
    props: [{ type: 'chair', x: 50, y: 126, w: 34 }],
    highlight: ['kneeF'],
    frames: [
      { at: 0, pose: { ...stand, anchor: { joint: 'ankleF', x: 104, y: FOOT }, armF: [10, 10], armB: [6, 6] } },
      {
        at: 0.45,
        pose: { torso: 38, armF: [88, 90], armB: [80, 84], legF: [80, -12], legB: [76, -14], anchor: { joint: 'ankleF', x: 104, y: FOOT } },
      },
      {
        at: 0.6,
        pose: { torso: 36, armF: [88, 90], armB: [80, 84], legF: [80, -12], legB: [76, -14], anchor: { joint: 'ankleF', x: 104, y: FOOT } },
      },
    ],
  },

  'glute-bridge': {
    label: 'Lift the hips until knees, hips and shoulders line up',
    duration: 3400,
    still: 1,
    props: [{ type: 'mat', x: 20, w: 150 }],
    highlight: ['hip'],
    frames: [
      { at: 0, pose: { torso: -90, head: 0, armF: [91, 91], armB: [90, 90], legF: [136, 22], legB: [132, 20], footF: 90, footB: 90, anchor: { joint: 'ankleF', x: 140, y: 163 } } },
      { at: 0.4, pose: { torso: -108, head: 18, armF: [86, 90], armB: [84, 88], legF: [108, -4], legB: [104, -6], footF: 90, footB: 90, anchor: { joint: 'ankleF', x: 140, y: 163 } } },
      { at: 0.62, pose: { torso: -108, head: 18, armF: [86, 90], armB: [84, 88], legF: [108, -4], legB: [104, -6], footF: 90, footB: 90, anchor: { joint: 'ankleF', x: 140, y: 163 } } },
    ],
  },

  march: {
    label: 'Marching on the spot',
    duration: 1400,
    frames: [
      { at: 0, pose: { torso: 2, armF: [-30, -10], armB: [40, 95], legF: [72, -4], legB: [-4, -4], anchor: { joint: 'hip', x: 100, y: 86 } } },
      { at: 0.5, pose: { torso: 2, armF: [40, 95], armB: [-30, -10], legF: [-4, -4], legB: [72, -4], anchor: { joint: 'hip', x: 100, y: 86 } } },
    ],
  },

  'leg-swing': {
    label: 'Relaxed leg swings, holding a wall',
    duration: 1800,
    props: [{ type: 'wall', x: 156 }],
    frames: [
      { at: 0, pose: { torso: 4, armF: [75, 88], armB: [70, 85], legF: [-38, -30], legB: [0, 0], anchor: { joint: 'ankleB', x: 104, y: FOOT } } },
      { at: 0.5, pose: { torso: -4, armF: [75, 88], armB: [70, 85], legF: [62, 58], legB: [0, 0], anchor: { joint: 'ankleB', x: 104, y: FOOT } } },
    ],
  },

  'side-leg-raise': {
    label: 'Top leg lifts slowly, toes forward',
    duration: 3000,
    still: 1,
    props: [{ type: 'mat', x: 16, w: 170 }],
    highlight: ['ankleF'],
    frames: [
      { at: 0, pose: { torso: -84, head: -6, armF: [92, 92], armB: [93, 93], legF: [91, 91], legB: [90, 90], footF: 90, footB: 90, anchor: { joint: 'hip', x: 96, y: 160 } } },
      { at: 0.45, pose: { torso: -84, head: -6, armF: [92, 92], armB: [93, 93], legF: [126, 126], legB: [90, 90], footF: 126, footB: 90, anchor: { joint: 'hip', x: 96, y: 160 } } },
      { at: 0.6, pose: { torso: -84, head: -6, armF: [92, 92], armB: [93, 93], legF: [126, 126], legB: [90, 90], footF: 126, footB: 90, anchor: { joint: 'hip', x: 96, y: 160 } } },
    ],
  },

  'pillow-squeeze': {
    label: 'Squeeze a pillow between the knees',
    duration: 2600,
    still: 1,
    props: [{ type: 'mat', x: 20, w: 150 }, { type: 'pillow', x: 125, y: 130 }],
    highlight: ['kneeF'],
    frames: [
      { at: 0, pose: { torso: -90, armF: [91, 91], armB: [90, 90], legF: [136, 22], legB: [132, 20], anchor: { joint: 'ankleF', x: 140, y: 163 } } },
      { at: 0.3, pose: { torso: -90, armF: [91, 91], armB: [90, 90], legF: [133, 19], legB: [129, 17], anchor: { joint: 'ankleF', x: 140, y: 163 } } },
      { at: 0.8, pose: { torso: -90, armF: [91, 91], armB: [90, 90], legF: [133, 19], legB: [129, 17], anchor: { joint: 'ankleF', x: 140, y: 163 } } },
    ],
  },

  'straight-leg-raise': {
    label: 'Straight leg lifts to the height of the bent knee',
    duration: 3200,
    still: 1,
    props: [{ type: 'mat', x: 16, w: 170 }],
    highlight: ['kneeF'],
    frames: [
      { at: 0, pose: { torso: -90, armF: [91, 91], armB: [90, 90], legF: [91, 91], legB: [138, 22], footF: 180, footB: 90, anchor: { joint: 'hip', x: 92, y: 161 } } },
      { at: 0.45, pose: { torso: -90, armF: [91, 91], armB: [90, 90], legF: [130, 130], legB: [138, 22], footF: 220, footB: 90, anchor: { joint: 'hip', x: 92, y: 161 } } },
      { at: 0.6, pose: { torso: -90, armF: [91, 91], armB: [90, 90], legF: [130, 130], legB: [138, 22], footF: 220, footB: 90, anchor: { joint: 'hip', x: 92, y: 161 } } },
    ],
  },

  'calf-raise': {
    label: 'Rise onto the toes, lower slowly',
    duration: 2600,
    still: 1,
    highlight: ['ankleF'],
    frames: [
      { at: 0, pose: { ...stand, legF: [0, 0], legB: [-1, -1], footF: 90, footB: 90, anchor: { joint: 'toeF', x: 116, y: FOOT } } },
      { at: 0.4, pose: { ...stand, legF: [0, 0], legB: [-1, -1], footF: 40, footB: 40, anchor: { joint: 'toeF', x: 116, y: FOOT } } },
      { at: 0.55, pose: { ...stand, legF: [0, 0], legB: [-1, -1], footF: 40, footB: 40, anchor: { joint: 'toeF', x: 116, y: FOOT } } },
    ],
  },

  'dead-bug': {
    label: 'Opposite arm and leg reach away, back flat',
    duration: 4400,
    still: 1,
    props: [{ type: 'mat', x: 16, w: 170 }],
    frames: [
      { at: 0, pose: { torso: -90, armF: [180, 180], armB: [178, 178], legF: [180, 90], legB: [178, 88], footF: 180, footB: 178, anchor: { joint: 'hip', x: 114, y: 160 } } },
      { at: 0.22, pose: { torso: -90, armF: [180, 180], armB: [260, 262], legF: [112, 108], legB: [178, 88], footF: 200, footB: 178, anchor: { joint: 'hip', x: 114, y: 160 } } },
      { at: 0.5, pose: { torso: -90, armF: [180, 180], armB: [178, 178], legF: [180, 90], legB: [178, 88], footF: 180, footB: 178, anchor: { joint: 'hip', x: 114, y: 160 } } },
      { at: 0.72, pose: { torso: -90, armF: [260, 262], armB: [178, 178], legF: [180, 90], legB: [112, 108], footF: 180, footB: 200, anchor: { joint: 'hip', x: 114, y: 160 } } },
    ],
  },

  'hip-flexor': {
    label: 'Half-kneeling, tuck the pelvis, shift forward gently',
    duration: 4000,
    still: 1,
    props: [{ type: 'mat', x: 30, w: 140 }],
    highlight: ['hip'],
    frames: [
      { at: 0, pose: { torso: 0, armF: [12, 6], armB: [-8, -4], legF: [90, 0], legB: [0, -90], footF: 90, footB: -90, anchor: { joint: 'kneeB', x: 88, y: 164 } } },
      { at: 0.45, pose: { torso: -6, armF: [12, 6], armB: [-8, -4], legF: [90, -20], legB: [-20, -90], footF: 90, footB: -90, anchor: { joint: 'kneeB', x: 88, y: 164 } } },
      { at: 0.75, pose: { torso: -6, armF: [12, 6], armB: [-8, -4], legF: [90, -20], legB: [-20, -90], footF: 90, footB: -90, anchor: { joint: 'kneeB', x: 88, y: 164 } } },
    ],
  },

  frog: {
    label: 'On all fours, knees wide, rock the hips back',
    duration: 4000,
    still: 1,
    props: [{ type: 'mat', x: 30, w: 150 }],
    highlight: ['hip'],
    frames: [
      { at: 0, pose: { torso: 80, head: 0, armF: [0, 0], armB: [2, 2], legF: [0, -90], legB: [2, -90], footF: -90, footB: -90, anchor: { joint: 'kneeF', x: 84, y: 164 } } },
      { at: 0.45, pose: { torso: 100, head: -10, armF: [52, 58], armB: [54, 60], legF: [48, -90], legB: [50, -90], footF: -90, footB: -90, anchor: { joint: 'kneeF', x: 84, y: 164 } } },
      { at: 0.7, pose: { torso: 100, head: -10, armF: [52, 58], armB: [54, 60], legF: [48, -90], legB: [50, -90], footF: -90, footB: -90, anchor: { joint: 'kneeF', x: 84, y: 164 } } },
    ],
  },

  'figure-4': {
    label: 'Ankle over the opposite knee, pull the thigh in',
    duration: 4000,
    still: 1,
    props: [{ type: 'mat', x: 16, w: 170 }],
    highlight: ['kneeF'],
    frames: [
      { at: 0, pose: { torso: -90, armF: [140, 150], armB: [138, 148], legB: [150, 20], legF: [118, 200], footF: 200, footB: 110, anchor: { joint: 'hip', x: 96, y: 160 } } },
      { at: 0.45, pose: { torso: -90, armF: [160, 175], armB: [158, 172], legB: [175, 60], legF: [140, 220], footF: 220, footB: 150, anchor: { joint: 'hip', x: 96, y: 160 } } },
      { at: 0.75, pose: { torso: -90, armF: [160, 175], armB: [158, 172], legB: [175, 60], legF: [140, 220], footF: 220, footB: 150, anchor: { joint: 'hip', x: 96, y: 160 } } },
    ],
  },

  'cat-cow': {
    label: "Cat-cow with the breath, then child's pose",
    duration: 7000,
    props: [{ type: 'mat', x: 30, w: 150 }],
    frames: [
      { at: 0, pose: { torso: 84, head: -40, armF: [0, 0], armB: [2, 2], legF: [0, -90], legB: [2, -90], footF: -90, footB: -90, anchor: { joint: 'kneeF', x: 84, y: 164 } } },
      { at: 0.25, pose: { torso: 76, head: 50, armF: [-4, -4], armB: [-2, -2], legF: [-6, -90], legB: [-4, -90], footF: -90, footB: -90, anchor: { joint: 'kneeF', x: 84, y: 164 } } },
      { at: 0.5, pose: { torso: 84, head: -40, armF: [0, 0], armB: [2, 2], legF: [0, -90], legB: [2, -90], footF: -90, footB: -90, anchor: { joint: 'kneeF', x: 84, y: 164 } } },
      { at: 0.7, pose: { torso: 105, head: -20, armF: [90, 92], armB: [90, 92], legF: [62, -90], legB: [64, -90], footF: -90, footB: -90, anchor: { joint: 'kneeF', x: 84, y: 164 } } },
      { at: 0.9, pose: { torso: 105, head: -20, armF: [90, 92], armB: [90, 92], legF: [62, -90], legB: [64, -90], footF: -90, footB: -90, anchor: { joint: 'kneeF', x: 84, y: 164 } } },
    ],
  },

  'hamstring-towel': {
    label: 'Towel round the foot, ease the straight leg towards you',
    duration: 4200,
    still: 1,
    props: [{ type: 'mat', x: 16, w: 170 }, { type: 'towel' }],
    highlight: ['kneeF'],
    frames: [
      { at: 0, pose: { torso: -90, armF: [150, 150], armB: [148, 148], legF: [165, 165], legB: [91, 91], footF: 255, footB: 180, anchor: { joint: 'hip', x: 100, y: 160 } } },
      { at: 0.45, pose: { torso: -90, armF: [162, 166], armB: [160, 164], legF: [184, 184], legB: [91, 91], footF: 274, footB: 180, anchor: { joint: 'hip', x: 100, y: 160 } } },
      { at: 0.75, pose: { torso: -90, armF: [162, 166], armB: [160, 164], legF: [184, 184], legB: [91, 91], footF: 274, footB: 180, anchor: { joint: 'hip', x: 100, y: 160 } } },
    ],
  },

  'quad-stretch': {
    label: 'Heel to glute, knees together, hand on a wall',
    duration: 4000,
    still: 1,
    props: [{ type: 'wall', x: 150 }],
    highlight: ['kneeB'],
    frames: [
      { at: 0, pose: { torso: 2, armF: [72, 88], armB: [-26, -10], legF: [0, 0], legB: [-4, -176], footB: -150, anchor: { joint: 'ankleF', x: 104, y: FOOT } } },
      { at: 0.45, pose: { torso: 0, armF: [72, 88], armB: [-34, -16], legF: [0, 0], legB: [-14, -178], footB: -150, anchor: { joint: 'ankleF', x: 104, y: FOOT } } },
      { at: 0.75, pose: { torso: 0, armF: [72, 88], armB: [-34, -16], legF: [0, 0], legB: [-14, -178], footB: -150, anchor: { joint: 'ankleF', x: 104, y: FOOT } } },
    ],
  },
}
