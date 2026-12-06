import { useEffect, useRef, useState } from 'react'

/** Tiny responsive SVG line chart with an optional target line. */
export function LineChart({ points, target, unit = '', lowerIsBetter, height = 140, format = (v: number) => String(Math.round(v)) }: {
  points: { x: string; y: number }[]; target?: number; unit?: string; lowerIsBetter?: boolean; height?: number; format?: (v: number) => string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(300)
  useEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  const pad = { l: 8, r: 8, t: 16, b: 22 }
  const ys = points.map((p) => p.y).concat(target !== undefined ? [target] : [])
  if (!points.length) return <div ref={ref} className="grid h-24 place-items-center text-sm text-mute">No data yet</div>
  let min = Math.min(...ys), max = Math.max(...ys)
  if (min === max) { min -= 1; max += 1 }
  const span = max - min
  min -= span * 0.15; max += span * 0.15
  const X = (i: number) => pad.l + (points.length === 1 ? (w - pad.l - pad.r) / 2 : (i / (points.length - 1)) * (w - pad.l - pad.r))
  const Y = (v: number) => pad.t + (1 - (v - min) / (max - min)) * (height - pad.t - pad.b)
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(p.y).toFixed(1)}`).join(' ')
  const best = lowerIsBetter ? Math.min(...points.map((p) => p.y)) : Math.max(...points.map((p) => p.y))
  return (
    <div ref={ref} className="w-full">
      <svg width={w} height={height} role="img" aria-label={`Chart: ${points.map((p) => `${p.x} ${format(p.y)}${unit}`).join(', ')}`}>
        {target !== undefined && (
          <g>
            <line x1={pad.l} x2={w - pad.r} y1={Y(target)} y2={Y(target)} stroke="var(--color-accent-2)" strokeDasharray="4 5" strokeWidth={1.5} opacity={0.7} />
            <text x={w - pad.r} y={Y(target) - 5} textAnchor="end" fontSize={11} fill="var(--color-accent-2)">target {format(target)}{unit}</text>
          </g>
        )}
        <path d={d} fill="none" stroke="var(--color-accent)" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={X(i)} cy={Y(p.y)} r={p.y === best ? 5 : 3.5} fill={p.y === best ? 'var(--color-accent)' : 'var(--color-ink)'} stroke="var(--color-accent)" strokeWidth={2} />
            {(points.length <= 6 || i === points.length - 1) && <text x={X(i)} y={Y(p.y) - 9} textAnchor="middle" fontSize={11} fill="#c9ced6">{format(p.y)}</text>}
            {(points.length <= 6 || i === 0 || i === points.length - 1) && <text x={X(i)} y={height - 5} textAnchor={i === 0 && points.length > 1 ? 'start' : i === points.length - 1 && points.length > 1 ? 'end' : 'middle'} fontSize={11} fill="#8b929c">{p.x}</text>}
          </g>
        ))}
      </svg>
    </div>
  )
}
