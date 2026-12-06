import { motion } from 'framer-motion'
import { Bar, Card, ScreenTitle } from '../components/ui'
import { BADGES, LEVELS } from '../data/rewards'
import { fmtShort } from '../lib/dates'
import { levelFor } from '../lib/progress'
import type { Data } from '../lib/useData'

export function Rewards({ data }: { data: Data }) {
  const { status } = data
  const lvl = levelFor(status.xp)
  const earned = BADGES.filter((b) => status.badges[b.id])
  return (
    <div className="space-y-4">
      <ScreenTitle title="Rewards" />
      <Card>
        <p className="text-sm text-mute">Level {lvl.index + 1} of {LEVELS.length}</p>
        <p className="num text-5xl font-bold leading-none text-accent">{lvl.name}</p>
        <Bar pct={lvl.pct} className="mt-4" />
        <p className="mt-2 text-sm text-mute">{status.xp} XP{lvl.next ? ` · ${lvl.toNext} to ${lvl.next.name}` : ''}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {LEVELS.map((l, i) => <span key={l.name} className={`rounded-full px-2.5 py-1 text-xs ${i <= lvl.index ? 'bg-accent/15 text-accent' : 'bg-panel-2 text-mute'}`}>{l.name}</span>)}
        </div>
      </Card>

      <div className="grid grid-cols-3 gap-2">
        <Mini value={status.streak} label="streak" />
        <Mini value={status.bestStreak} label="best streak" />
        <Mini value={status.shields} label={status.shields === 1 ? 'shield' : 'shields'} />
      </div>
      <p className="text-xs text-mute">Streaks count planned sessions, so rest days never break them. A Streak Shield arrives every four full weeks and covers one genuinely busy week.</p>

      <h2 className="num pt-2 text-2xl font-bold">Badges <span className="text-mute text-lg">{earned.length}/{BADGES.length}</span></h2>
      <div className="grid grid-cols-2 gap-2">
        {BADGES.map((b) => {
          const on = status.badges[b.id]
          return (
            <motion.div key={b.id} initial={false} animate={{ opacity: on ? 1 : 0.55 }} className={`rounded-2xl border p-3 ${on ? 'border-accent/40 bg-accent/10' : 'border-line bg-panel'}`}>
              <div className={`mb-2 grid h-9 w-9 place-items-center rounded-full ${on ? 'bg-accent text-ink' : 'bg-panel-2 text-mute'}`} aria-hidden>
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                  {on ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <><rect x="6" y="11" width="12" height="9" rx="2" /><path d="M9 11V8a3 3 0 016 0v3" /></>}
                </svg>
              </div>
              <p className="text-sm font-semibold leading-tight">{b.name}</p>
              <p className="mt-0.5 text-xs leading-snug text-mute">{on ? `Earned ${fmtShort(on)}` : b.desc}</p>
            </motion.div>
          )
        })}
      </div>

      <h2 className="num pt-2 text-2xl font-bold">Coach’s log</h2>
      <Card className="!p-4">
        {status.log.length === 0 ? <p className="text-sm text-mute">Nothing here yet. Missed sessions, catch-ups and shields show up here, honestly and without judgement.</p> : (
          <ul className="space-y-3">
            {status.log.map((e, k) => (
              <li key={k} className="flex gap-3 text-sm">
                <span className="num w-12 shrink-0 text-mute">{fmtShort(e.date)}</span>
                <span className={e.kind === 'reset' ? 'text-warn' : e.kind === 'shield-earned' || e.kind === 'cleared' ? 'text-accent' : 'text-soft'}>{e.text}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}

function Mini({ value, label }: { value: number; label: string }) {
  return <div className="rounded-2xl bg-panel p-3 text-center"><div className="num text-3xl font-bold">{value}</div><div className="text-xs text-mute">{label}</div></div>
}
