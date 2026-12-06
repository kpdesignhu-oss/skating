import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { buzz } from '../lib/feedback'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl bg-panel border border-line/70 p-5 ${className}`}>{children}</div>
}

type BtnProps = { children: ReactNode; onClick?: () => void; variant?: 'primary' | 'ghost' | 'soft' | 'danger'; className?: string; disabled?: boolean; label?: string; type?: 'button' | 'submit' }
export function Button({ children, onClick, variant = 'soft', className = '', disabled, label, type = 'button' }: BtnProps) {
  const v = {
    primary: 'bg-accent text-ink font-semibold shadow-[0_8px_30px_-8px_rgba(200,245,60,.55)]',
    soft: 'bg-panel-2 text-white border border-line',
    ghost: 'bg-transparent text-soft',
    danger: 'bg-bad/15 text-bad border border-bad/30',
  }[variant]
  return (
    <motion.button
      type={type}
      aria-label={label}
      disabled={disabled}
      whileTap={{ scale: 0.96 }}
      onClick={() => { buzz(10); onClick?.() }}
      className={`min-h-12 rounded-2xl px-5 text-[15px] transition-opacity disabled:opacity-40 ${v} ${className}`}
    >
      {children}
    </motion.button>
  )
}

export function Bar({ pct, className = '' }: { pct: number; className?: string }) {
  return (
    <div className={`h-2.5 rounded-full bg-panel-2 overflow-hidden ${className}`}>
      <motion.div className="h-full rounded-full bg-accent" initial={{ width: 0 }} animate={{ width: `${Math.round(Math.min(1, Math.max(0, pct)) * 100)}%` }} transition={{ type: 'spring', stiffness: 80, damping: 18 }} />
    </div>
  )
}

export function Pill({ children, tone = 'mute' }: { children: ReactNode; tone?: 'mute' | 'accent' | 'warn' | 'cyan' }) {
  const t = { mute: 'bg-panel-2 text-soft', accent: 'bg-accent/15 text-accent', warn: 'bg-warn/15 text-warn', cyan: 'bg-accent-2/15 text-accent-2' }[tone]
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${t}`}>{children}</span>
}

export function ScreenTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <header className="mb-5">
      <h1 className="num text-4xl font-bold leading-none">{title}</h1>
      {sub && <p className="mt-2 text-sm text-mute">{sub}</p>}
    </header>
  )
}

export function Ring({ pct, size = 220, stroke = 12, children }: { pct: number; size?: number; stroke?: number; children?: ReactNode }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--color-panel-2)" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--color-accent)" strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, Math.max(0, pct)))} style={{ transition: 'stroke-dashoffset .25s linear' }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  )
}

/** 0–10 chip picker, used for knee pain and effort. */
export function Scale({ value, onChange, from = 0, to = 10, label }: { value?: number; onChange: (n: number) => void; from?: number; to?: number; label: string }) {
  const nums = Array.from({ length: to - from + 1 }, (_, i) => from + i)
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-6 gap-1.5">
      {nums.map((n) => {
        const on = value === n
        const hot = label.toLowerCase().includes('pain') && n > 3
        return (
          <button key={n} role="radio" aria-checked={on} onClick={() => { buzz(8); onChange(n) }}
            className={`num h-12 rounded-xl text-lg font-semibold border transition-colors ${on ? (hot ? 'bg-warn text-ink border-warn' : 'bg-accent text-ink border-accent') : 'bg-panel-2 border-line text-soft'}`}>
            {n}
          </button>
        )
      })}
    </div>
  )
}
