import { motion } from 'framer-motion'
import { useMemo } from 'react'
import { Button } from './ui'
import { useReducedMotion } from '../lib/useReducedMotion'

export function Celebrate({ title, lines, onClose }: { title: string; lines: string[]; onClose: () => void }) {
  const reduced = useReducedMotion()
  const bits = useMemo(() => Array.from({ length: reduced ? 0 : 60 }, (_, i) => ({
    i, x: Math.random() * 100, d: 1.6 + Math.random() * 1.6, r: Math.random() * 720 - 360, delay: Math.random() * 0.4,
    c: ['#c8f53c', '#5ee6f0', '#ffffff', '#ffb547'][i % 4], w: 6 + Math.random() * 6,
  })), [reduced])
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/85 p-6 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={title}>
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        {bits.map((b) => (
          <motion.span key={b.i} className="absolute top-0 block rounded-sm" style={{ left: `${b.x}%`, width: b.w, height: b.w * 0.5, background: b.c }}
            initial={{ y: -20, rotate: 0, opacity: 1 }} animate={{ y: '105vh', rotate: b.r, opacity: [1, 1, 0.6] }} transition={{ duration: b.d, delay: b.delay, ease: 'easeIn' }} />
        ))}
      </div>
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 16 }}
        className="relative w-full max-w-sm rounded-3xl border border-accent/40 bg-panel p-6 text-center">
        <p className="num text-5xl font-bold leading-none text-accent">{title}</p>
        <ul className="mt-4 space-y-1.5 text-soft">{lines.map((l) => <li key={l}>{l}</li>)}</ul>
        <Button variant="primary" className="mt-6 w-full" onClick={onClose}>Keep rolling</Button>
      </motion.div>
    </div>
  )
}
