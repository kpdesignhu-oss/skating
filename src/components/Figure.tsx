import { useEffect, useRef, useState } from 'react'
import { ANIMATIONS, type Pose, type Prop } from '../data/poses'
import { useReducedMotion } from '../lib/useReducedMotion'

/** Segment lengths in SVG units. viewBox is 200 x 180, ground at y = 170. */
const L = { torso: 50, neck: 7, head: 9, thigh: 40, shin: 40, upper: 26, fore: 24, foot: 12 }
export const GROUND = 170

type Pt = [number, number]
const rad = (d: number) => (d * Math.PI) / 180
/** Limb direction: angle from straight down, positive towards the figure's front (right). */
const down = (p: Pt, a: number, len: number): Pt => [p[0] + len * Math.sin(rad(a)), p[1] + len * Math.cos(rad(a))]
/** Torso direction: angle from straight up, positive leaning forward. */
const up = (p: Pt, a: number, len: number): Pt => [p[0] + len * Math.sin(rad(a)), p[1] - len * Math.cos(rad(a))]

export function solve(p: Pose) {
  const hip0: Pt = [0, 0]
  const sh = up(hip0, p.torso, L.torso)
  const neck = up(sh, p.torso + (p.head ?? 0), L.neck)
  const head = up(neck, p.torso + (p.head ?? 0), L.head)
  const kneeF = down(hip0, p.legF[0], L.thigh)
  const ankleF = down(kneeF, p.legF[1], L.shin)
  const kneeB = down(hip0, p.legB[0], L.thigh)
  const ankleB = down(kneeB, p.legB[1], L.shin)
  const toeF = down(ankleF, p.footF ?? 90, L.foot)
  const toeB = down(ankleB, p.footB ?? 90, L.foot)
  const elbF = down(sh, p.armF[0], L.upper)
  const handF = down(elbF, p.armF[1], L.fore)
  const elbB = down(sh, p.armB[0], L.upper)
  const handB = down(elbB, p.armB[1], L.fore)
  const pts = { hip: hip0, sh, head, kneeF, ankleF, kneeB, ankleB, toeF, toeB, elbF, handF, elbB, handB }
  const a = pts[p.anchor.joint]
  const dx = p.anchor.x - a[0]
  const dy = p.anchor.y - a[1]
  const out = {} as Record<keyof typeof pts, Pt>
  for (const k of Object.keys(pts) as (keyof typeof pts)[]) out[k] = [pts[k][0] + dx, pts[k][1] + dy]
  return out
}

const ease = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const lerpPair = (a: [number, number], b: [number, number], t: number): [number, number] => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]

function mix(a: Pose, b: Pose, t: number): Pose {
  return {
    torso: lerp(a.torso, b.torso, t),
    head: lerp(a.head ?? 0, b.head ?? 0, t),
    armF: lerpPair(a.armF, b.armF, t),
    armB: lerpPair(a.armB, b.armB, t),
    legF: lerpPair(a.legF, b.legF, t),
    legB: lerpPair(a.legB, b.legB, t),
    footF: lerp(a.footF ?? 90, b.footF ?? 90, t),
    footB: lerp(a.footB ?? 90, b.footB ?? 90, t),
    anchor: { joint: a.anchor.joint, x: lerp(a.anchor.x, b.anchor.x, t), y: lerp(a.anchor.y, b.anchor.y, t) },
  }
}

function PropShape({ prop }: { prop: Prop }) {
  const s = { fill: 'none', stroke: 'var(--prop)', strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (prop.type) {
    case 'chair':
      return (
        <g {...s}>
          <path d={`M${prop.x} ${prop.y} h${prop.w ?? 38} M${prop.x + 3} ${prop.y} V${GROUND} M${prop.x + (prop.w ?? 38) - 3} ${prop.y} V${GROUND} M${prop.x + 2} ${prop.y} V${prop.y - 36}`} />
        </g>
      )
    case 'step':
      return <rect x={prop.x} y={prop.y} width={prop.w ?? 44} height={GROUND - prop.y} rx={3} fill="var(--prop-fill)" stroke="var(--prop)" strokeWidth={2} />
    case 'wall':
      return <path d={`M${prop.x} ${GROUND} V20`} {...s} />
    case 'mat':
      return <rect x={prop.x} y={GROUND - 3} width={prop.w ?? 140} height={3} rx={1.5} fill="var(--prop)" />
    case 'pillow':
      return <ellipse cx={prop.x} cy={prop.y} rx={7} ry={5} fill="var(--prop-fill)" stroke="var(--prop)" strokeWidth={2} />
    case 'towel':
      return null
  }
}

interface FigureProps {
  animation: string
  className?: string
  /** Flip horizontally, used to show the other side */
  mirror?: boolean
  paused?: boolean
  label?: string
}

export function Figure({ animation, className, mirror, paused, label }: FigureProps) {
  const anim = ANIMATIONS[animation] ?? ANIMATIONS.stand
  const reduced = useReducedMotion()
  const [pose, setPose] = useState<Pose>(anim.frames[anim.still ?? 0].pose)
  const start = useRef<number | null>(null)

  useEffect(() => {
    start.current = null
    setPose(anim.frames[anim.still ?? 0].pose)
    if (reduced || paused || anim.frames.length < 2) return
    let raf = 0
    const tick = (now: number) => {
      if (start.current === null) start.current = now
      const t = ((now - start.current) % anim.duration) / anim.duration
      const fr = anim.frames
      let i = fr.length - 1
      for (let k = 0; k < fr.length; k++) if (fr[k].at <= t) i = k
      const a = fr[i]
      const b = fr[(i + 1) % fr.length]
      const end = i + 1 < fr.length ? b.at : 1
      const local = end === a.at ? 0 : (t - a.at) / (end - a.at)
      setPose(mix(a.pose, b.pose, ease(Math.min(1, Math.max(0, local)))))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [anim, reduced, paused])

  const j = solve(pose)
  const line = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')
  const limb = { fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

  return (
    <svg viewBox="0 -14 200 194" className={className} role="img" aria-label={label ?? anim.label}>
      <g transform={mirror ? 'translate(200 0) scale(-1 1)' : undefined}>
        <line x1={8} x2={192} y1={GROUND + 1.5} y2={GROUND + 1.5} stroke="var(--ground)" strokeWidth={2} strokeLinecap="round" />
        {anim.props?.map((p, i) => <PropShape key={i} prop={p} />)}
        {anim.props?.some((p) => p.type === 'towel') && (
          <path d={line([j.handF, j.toeF])} stroke="var(--accent-2)" strokeWidth={2.5} strokeDasharray="1 4" strokeLinecap="round" fill="none" />
        )}
        <g {...limb} stroke="var(--limb-far)" strokeWidth={7}>
          <path d={line([j.sh, j.elbB, j.handB])} />
          <path d={line([j.hip, j.kneeB, j.ankleB, j.toeB])} />
        </g>
        <g {...limb} stroke="var(--limb)" strokeWidth={8}>
          <path d={line([j.hip, j.sh])} strokeWidth={10} />
          <path d={line([j.hip, j.kneeF, j.ankleF, j.toeF])} />
          <path d={line([j.sh, j.elbF, j.handF])} />
        </g>
        <circle cx={j.head[0]} cy={j.head[1]} r={L.head} fill="var(--limb)" />
        {anim.highlight?.map((h) => (
          <circle key={h} cx={j[h][0]} cy={j[h][1]} r={5} fill="none" stroke="var(--accent-2)" strokeWidth={2} opacity={0.9} />
        ))}
      </g>
    </svg>
  )
}
