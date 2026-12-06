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

  squat: {
    label: 'Chest proud, knees over the toes',
    duration: 3200,
    still: 1,
    highlight: ['kneeF'],
    frames: [
      { at: 0, pose: { ...stand, armF: [10, 10], armB: [6, 6] } },
      { at: 0.45, pose: { torso: 36, armF: [86, 88], armB: [80, 84], legF: [78, -16], legB: [74, -18], anchor: { joint: 'ankleF', x: 104, y: FOOT } } },
      { at: 0.55, pose: { torso: 36, armF: [86, 88], armB: [80, 84], legF: [78, -16], legB: [74, -18], anchor: { joint: 'ankleF', x: 104, y: FOOT } } },
    ],
  },

  'split-squat': {
    label: 'Back foot on a chair, drop straight down',
    duration: 3400,
    still: 1,
    props: [{ type: 'chair', x: 22, y: 127, w: 32 }],
    highlight: ['kneeF'],
    frames: [
      { at: 0, pose: { torso: 4, armF: [8, 6], armB: [-6, -4], legF: [14, -6], legB: [-34, -88], footB: -120, anchor: { joint: 'ankleF', x: 120, y: FOOT } } },
      { at: 0.45, pose: { torso: 12, armF: [20, 10], armB: [10, 6], legF: [70, -14], legB: [-19, -137], footB: -110, anchor: { joint: 'ankleF', x: 120, y: FOOT } } },
      { at: 0.55, pose: { torso: 12, armF: [20, 10], armB: [10, 6], legF: [70, -14], legB: [-19, -137], footB: -110, anchor: { joint: 'ankleF', x: 120, y: FOOT } } },
    ],
  },

  'split-squat-static': {
    label: 'Small range, both feet on the floor',
    duration: 3200,
    still: 1,
    props: [{ type: 'wall', x: 168 }],
    highlight: ['kneeF'],
    frames: [
      { at: 0, pose: { torso: 2, armF: [70, 84], armB: [-4, -2], legF: [16, -8], legB: [-24, -24], footB: 60, anchor: { joint: 'ankleF', x: 124, y: FOOT } } },
      { at: 0.45, pose: { torso: 4, armF: [74, 88], armB: [-4, -2], legF: [48, -12], legB: [-4, -56], footB: 30, anchor: { joint: 'ankleF', x: 124, y: FOOT } } },
      { at: 0.55, pose: { torso: 4, armF: [74, 88], armB: [-4, -2], legF: [48, -12], legB: [-4, -56], footB: 30, anchor: { joint: 'ankleF', x: 124, y: FOOT } } },
    ],
  },

  'lateral-lunge': {
    label: 'Step wide, sit into one hip, other leg long',
    duration: 3400,
    still: 1,
    highlight: ['kneeF'],
    frames: [
      { at: 0, pose: { torso: 4, armF: [20, 60], armB: [16, 56], legF: [24, 24], legB: [-24, -24], anchor: { joint: 'ankleB', x: 70, y: FOOT } } },
      { at: 0.45, pose: { torso: 30, armF: [40, 70], armB: [36, 66], legF: [70, -18], legB: [-58, -58], anchor: { joint: 'ankleB', x: 70, y: FOOT } } },
      { at: 0.55, pose: { torso: 30, armF: [40, 70], armB: [36, 66], legF: [70, -18], legB: [-58, -58], anchor: { joint: 'ankleB', x: 70, y: FOOT } } },
    ],
  },

  'single-leg-bridge': {
    label: 'One foot down, other leg long, hips level',
    duration: 3400,
    still: 1,
    props: [{ type: 'mat', x: 20, w: 150 }],
    highlight: ['hip'],
    frames: [
      { at: 0, pose: { torso: -90, armF: [91, 91], armB: [90, 90], legB: [136, 22], legF: [118, 118], footF: 208, anchor: { joint: 'ankleB', x: 140, y: 163 } } },
      { at: 0.4, pose: { torso: -108, head: 18, armF: [86, 90], armB: [84, 88], legB: [108, -4], legF: [108, 108], footF: 198, anchor: { joint: 'ankleB', x: 140, y: 163 } } },
      { at: 0.62, pose: { torso: -108, head: 18, armF: [86, 90], armB: [84, 88], legB: [108, -4], legF: [108, 108], footF: 198, anchor: { joint: 'ankleB', x: 140, y: 163 } } },
    ],
  },

  'wall-sit': {
    label: 'Back flat on the wall, knees above the ankles',
    duration: 3000,
    props: [{ type: 'wall', x: 58 }],
    highlight: ['kneeF'],
    frames: [
      { at: 0, pose: { torso: 0, armF: [40, 80], armB: [38, 78], legF: [90, 0], legB: [88, 0], anchor: { joint: 'hip', x: 66, y: 126 } } },
      { at: 0.5, pose: { torso: 0, armF: [42, 82], armB: [40, 80], legF: [90, 0], legB: [88, 0], anchor: { joint: 'hip', x: 66, y: 126 } } },
    ],
  },

  'wall-sit-high': {
    label: 'Shallow bend only, back on the wall',
    duration: 3000,
    props: [{ type: 'wall', x: 58 }],
    highlight: ['kneeF'],
    frames: [
      { at: 0, pose: { torso: 0, armF: [10, 10], armB: [8, 8], legF: [44, 0], legB: [42, 0], anchor: { joint: 'hip', x: 66, y: 103 } } },
      { at: 0.5, pose: { torso: 0, armF: [12, 12], armB: [10, 10], legF: [44, 0], legB: [42, 0], anchor: { joint: 'hip', x: 66, y: 103 } } },
    ],
  },

  plank: {
    label: 'One straight line from head to heels',
    duration: 3000,
    props: [{ type: 'mat', x: 16, w: 170 }],
    highlight: ['hip'],
    frames: [
      { at: 0, pose: { torso: 76, head: 10, armF: [0, 90], armB: [2, 92], legF: [-82, -82], legB: [-83, -83], footF: 20, footB: 20, anchor: { joint: 'elbF', x: 144, y: 165 } } },
      { at: 0.5, pose: { torso: 77, head: 10, armF: [0, 90], armB: [2, 92], legF: [-83, -83], legB: [-84, -84], footF: 20, footB: 20, anchor: { joint: 'elbF', x: 144, y: 165 } } },
    ],
  },

  'side-plank': {
    label: 'Hips high, body in one line',
    duration: 3000,
    props: [{ type: 'mat', x: 16, w: 170 }],
    highlight: ['hip'],
    frames: [
      { at: 0, pose: { torso: 76, head: 0, armF: [180, 175], armB: [0, 90], legF: [-79, -79], legB: [-80, -80], footF: 10, footB: 10, anchor: { joint: 'elbB', x: 144, y: 165 } } },
      { at: 0.5, pose: { torso: 76, head: 0, armF: [184, 180], armB: [0, 90], legF: [-79, -79], legB: [-80, -80], footF: 10, footB: 10, anchor: { joint: 'elbB', x: 144, y: 165 } } },
    ],
  },

  'squat-jump': {
    label: 'Jump tall, land softly with knees bent',
    duration: 2200,
    still: 0,
    highlight: ['kneeF'],
    frames: [
      { at: 0, pose: { torso: 34, armF: [-30, -20], armB: [-34, -24], legF: [74, -16], legB: [70, -18], anchor: { joint: 'ankleF', x: 104, y: FOOT } } },
      { at: 0.3, pose: { torso: 0, armF: [-30, -20], armB: [-34, -24], legF: [2, 2], legB: [-2, -2], footF: 30, footB: 30, anchor: { joint: 'ankleF', x: 104, y: 150 } } },
      { at: 0.55, pose: { torso: 30, armF: [60, 70], armB: [56, 66], legF: [70, -14], legB: [66, -16], anchor: { joint: 'ankleF', x: 104, y: FOOT } } },
    ],
  },

  'skater-jump': {
    label: 'Bound sideways, land on one leg and hold',
    duration: 2400,
    still: 2,
    frames: [
      { at: 0, pose: { torso: 30, armF: [-40, -30], armB: [60, 80], legF: [60, -14], legB: [-40, -70], anchor: { joint: 'ankleF', x: 104, y: FOOT } } },
      { at: 0.3, pose: { torso: 16, armF: [40, 60], armB: [-20, -10], legF: [30, 0], legB: [20, -30], anchor: { joint: 'ankleF', x: 118, y: 146 } } },
      { at: 0.55, pose: { torso: 30, armF: [60, 80], armB: [-40, -30], legF: [60, -14], legB: [-40, -70], anchor: { joint: 'ankleF', x: 132, y: FOOT } } },
      { at: 0.8, pose: { torso: 30, armF: [60, 80], armB: [-40, -30], legF: [60, -14], legB: [-40, -70], anchor: { joint: 'ankleF', x: 132, y: FOOT } } },
    ],
  },

  'skater-step': {
    label: 'Step wide and balance on that leg',
    duration: 3000,
    still: 1,
    frames: [
      { at: 0, pose: { torso: 20, armF: [20, 40], armB: [10, 30], legF: [40, -10], legB: [-30, -40], anchor: { joint: 'ankleF', x: 104, y: FOOT } } },
      { at: 0.4, pose: { torso: 30, armF: [60, 80], armB: [-40, -30], legF: [60, -14], legB: [-40, -70], anchor: { joint: 'ankleF', x: 104, y: FOOT } } },
      { at: 0.7, pose: { torso: 30, armF: [60, 80], armB: [-40, -30], legF: [60, -14], legB: [-40, -70], anchor: { joint: 'ankleF', x: 104, y: FOOT } } },
    ],
  },

  'tuck-jump': {
    label: 'Explode up, knees to chest, land soft',
    duration: 2200,
    still: 1,
    frames: [
      { at: 0, pose: { torso: 30, armF: [-30, -20], armB: [-34, -24], legF: [66, -16], legB: [62, -18], anchor: { joint: 'hip', x: 100, y: 116 } } },
      { at: 0.35, pose: { torso: 10, armF: [60, 120], armB: [56, 116], legF: [120, 10], legB: [116, 6], footF: 60, footB: 60, anchor: { joint: 'hip', x: 100, y: 96 } } },
      { at: 0.6, pose: { torso: 30, armF: [50, 70], armB: [46, 66], legF: [66, -16], legB: [62, -18], anchor: { joint: 'hip', x: 100, y: 116 } } },
    ],
  },

  'step-up': {
    label: 'Whole foot on the step, push through the heel',
    duration: 3200,
    still: 1,
    props: [{ type: 'step', x: 110, y: 142, w: 50 }],
    highlight: ['kneeF'],
    frames: [
      { at: 0, pose: { torso: 16, armF: [20, 10], armB: [-10, -6], legF: [62, -6], legB: [-6, -6], anchor: { joint: 'ankleF', x: 126, y: 138 } } },
      { at: 0.45, pose: { torso: 2, armF: [8, 6], armB: [-6, -4], legF: [0, 0], legB: [10, -40], anchor: { joint: 'ankleF', x: 126, y: 138 } } },
      { at: 0.6, pose: { torso: 2, armF: [8, 6], armB: [-6, -4], legF: [0, 0], legB: [10, -40], anchor: { joint: 'ankleF', x: 126, y: 138 } } },
    ],
  },

  balance: {
    label: 'Soft knee, tall posture, eyes closed when steady',
    duration: 3600,
    frames: [
      { at: 0, pose: { torso: 2, head: 4, armF: [70, 80], armB: [-60, -70], legF: [4, -2], legB: [30, -50], anchor: { joint: 'ankleF', x: 104, y: FOOT } } },
      { at: 0.5, pose: { torso: -2, head: 4, armF: [64, 74], armB: [-66, -76], legF: [2, -4], legB: [32, -48], anchor: { joint: 'ankleF', x: 104, y: FOOT } } },
    ],
  },

  'ankle-alphabet': {
    label: 'Draw the letters with the big toe',
    duration: 3000,
    props: [{ type: 'chair', x: 42, y: 128, w: 36 }],
    highlight: ['toeF'],
    frames: [
      { at: 0, pose: { torso: -4, armF: [10, 40], armB: [8, 38], legF: [80, 80], legB: [90, 0], footF: 150, anchor: { joint: 'hip', x: 66, y: 124 } } },
      { at: 0.33, pose: { torso: -4, armF: [10, 40], armB: [8, 38], legF: [80, 80], legB: [90, 0], footF: 100, anchor: { joint: 'hip', x: 66, y: 124 } } },
      { at: 0.66, pose: { torso: -4, armF: [10, 40], armB: [8, 38], legF: [80, 80], legB: [90, 0], footF: 190, anchor: { joint: 'hip', x: 66, y: 124 } } },
    ],
  },

  'hollow-hold': {
    label: 'Lower back down, shoulders and legs just off the floor',
    duration: 3000,
    props: [{ type: 'mat', x: 16, w: 170 }],
    highlight: ['hip'],
    frames: [
      { at: 0, pose: { torso: -78, head: 0, armF: [-100, -100], armB: [-102, -102], legF: [100, 100], legB: [99, 99], footF: 130, footB: 130, anchor: { joint: 'hip', x: 104, y: 163 } } },
      { at: 0.5, pose: { torso: -76, head: 0, armF: [-98, -98], armB: [-100, -100], legF: [102, 102], legB: [101, 101], footF: 132, footB: 132, anchor: { joint: 'hip', x: 104, y: 163 } } },
    ],
  },
}
