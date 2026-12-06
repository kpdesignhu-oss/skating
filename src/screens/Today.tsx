import { motion } from 'framer-motion'
import { Figure } from '../components/Figure'
import { Bar, Button, Card, Pill } from '../components/ui'
import { CATCH_UP } from '../data/plan'
import type { SessionTemplate } from '../data/types'
import { addDays, fmtDay, fmtShort } from '../lib/dates'
import { db } from '../lib/db'
import { levelFor } from '../lib/progress'
import { dailyOn, isDeload, isTestDay, mainWeek, phaseFor, plannedOn, PLAN_START } from '../lib/schedule'
import type { Data } from '../lib/useData'

const ANIM: Record<string, string> = { workout: 'box-squat', mobility: 'glute-bridge', ice: 'stand', cardio: 'stand', test: 'stand', 'catch-up': 'box-squat' }

export function Today({ data, onStart, onTest }: { data: Data; onStart: (t: SessionTemplate, date: string, catchUp?: boolean) => void; onTest: () => void }) {
  const { today, settings, logs, swaps, status } = data
  const before = today < PLAN_START
  const day = before ? PLAN_START : today
  const phase = phaseFor(day)
  const planned = plannedOn(day, settings).map((p) => p.session)
  const daily = dailyOn(day)
  const lvl = levelFor(status.xp)
  const doneToday = (id: string) => logs.some((l) => l.date === today && l.sessionId === id)
  const swapped = (id: string) => swaps.some((s) => s.date === today && s.sessionId === id)

  let nextKey: { date: string; t: SessionTemplate } | undefined
  for (let k = 1; k < 14 && !nextKey; k++) {
    const d = addDays(day, k)
    const p = plannedOn(d, settings)[0]
    if (p) nextKey = { date: d, t: p.session }
  }

  return (
    <div className="space-y-4">
      <header className="flex items-end justify-between gap-3">
        <div>
          <p className="text-sm text-mute">{fmtDay(today)}</p>
          <h1 className="num text-[44px] font-bold leading-none">Today</h1>
        </div>
        <div className="text-right">
          <p className="num text-4xl font-bold leading-none text-accent">{status.streak}</p>
          <p className="text-xs text-mute">session streak</p>
        </div>
      </header>

      <Card className="!p-4">
        <div className="flex items-baseline justify-between">
          <p className="font-semibold">{lvl.name} <span className="text-mute font-normal">· level {lvl.index + 1}</span></p>
          <p className="num text-mute">{status.xp} XP</p>
        </div>
        <Bar pct={lvl.pct} className="mt-2.5" />
        <p className="mt-1.5 text-xs text-mute">{lvl.next ? `${lvl.toNext} XP to ${lvl.next.name}` : 'Top level reached'}</p>
      </Card>

      {phase && (
        <div className="flex flex-wrap gap-2">
          <Pill tone="accent">{phase.label}</Pill>
          {mainWeek(day) > 0 && <Pill>Week {mainWeek(day)}</Pill>}
          {isDeload(day) && <Pill tone="cyan">Deload week</Pill>}
          {settings.kneeCaution && <Pill tone="warn">Knee caution on</Pill>}
        </div>
      )}

      {data.jumpsBlocked && (
        <Card className="border-warn/30 bg-warn/10 !p-4 text-sm text-warn">
          Your knee or ankle has been sore two sessions in a row, so jumps are paused until {fmtShort(data.blockedUntil!)}. Easier versions are in your workouts. If it keeps hurting, it is worth seeing a physio.
        </Card>
      )}

      {before && (
        <Card className="!p-4 text-sm text-soft">The trial phase starts tomorrow, {fmtShort(PLAN_START)}. You can try the mobility routine today if you like.</Card>
      )}

      {!before && planned.length === 0 && (
        <Card>
          <p className="num text-3xl font-bold">Rest day</p>
          <p className="mt-1 text-mute">Recovery is part of the plan. Rest days never break your streak.</p>
          {nextKey && <p className="mt-3 text-sm text-soft">Next: <span className="text-white">{nextKey.t.title}</span>, {fmtDay(nextKey.date)}</p>}
        </Card>
      )}

      {(before ? [] : planned).map((t) => (
        <SessionCard key={t.id} t={t} done={doneToday(t.id)} swapped={swapped(t.id)}
          onStart={() => onStart(t, today, t.kind === 'workout' && !!status.debt)}
          onSwap={async () => { await db.swaps.add({ date: today, sessionId: t.id }) }}
          onUnswap={async () => { await db.swaps.where({ date: today, sessionId: t.id }).delete() }}
          debt={t.kind === 'workout' && !!status.debt} />
      ))}

      {isTestDay(today) && (
        <Card className="border-accent-2/30">
          <p className="text-sm text-accent-2">First Saturday of the month</p>
          <p className="num mt-1 text-3xl font-bold">Fitness test day</p>
          <p className="mt-1 text-sm text-mute">Log this month’s tests to see your progress. +150 XP.</p>
          <Button variant="primary" className="mt-4 w-full" onClick={onTest}>Log tests</Button>
        </Card>
      )}

      {status.debt && !planned.some((t) => t.kind === 'workout') && (
        <Card className="border-warn/30">
          <p className="text-sm text-warn">Catch-up waiting</p>
          <p className="mt-1 text-soft">You missed {status.debt.session} on {fmtShort(status.debt.since)}. A quick 10 minutes clears it. No guilt, just keep rolling.</p>
          <Button className="mt-4 w-full" onClick={() => onStart(CATCH_UP, today)}>Do the 10-minute catch-up</Button>
        </Card>
      )}

      {daily.map((t) => (
        <Card key={t.id} className="!p-4">
          <div className="flex items-center gap-4">
            <Figure animation="hip-flexor" paused className="h-20 w-24 shrink-0 rounded-2xl bg-panel-2" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{t.title}</p>
              <p className="text-sm text-mute">{t.minutes[0]} min · {t.summary}</p>
            </div>
          </div>
          <Button variant={doneToday(t.id) ? 'soft' : 'primary'} className="mt-3 w-full" onClick={() => onStart(t, today)}>
            {doneToday(t.id) ? 'Done today ✓  Again?' : 'Start mobility'}
          </Button>
        </Card>
      ))}
    </div>
  )
}

function SessionCard({ t, done, swapped, debt, onStart, onSwap, onUnswap }: { t: SessionTemplate; done: boolean; swapped: boolean; debt: boolean; onStart: () => void; onSwap: () => void; onUnswap: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="relative overflow-hidden !p-0">
        <div className="flex">
          <div className="flex-1 p-5 pr-2">
            <p className="text-sm text-accent">Today’s session</p>
            <p className="num mt-1 text-[34px] font-bold leading-[1.02]">{t.title}</p>
            <p className="mt-2 text-sm text-mute">{t.minutes[0]}–{t.minutes[1]} min · {t.summary}</p>
            {debt && !done && <p className="mt-2 text-sm text-warn">Includes a 10-minute catch-up at the end.</p>}
          </div>
          <Figure animation={ANIM[t.kind]} className="w-32 shrink-0" />
        </div>
        <div className="px-5 pb-5">
          {done ? (
            <p className="rounded-2xl bg-accent/10 py-3.5 text-center font-semibold text-accent">Done ✓ Great work</p>
          ) : swapped ? (
            <div className="flex items-center justify-between rounded-2xl bg-panel-2 p-3 pl-4 text-sm"><span className="text-soft">Marked as a rest swap</span><Button variant="ghost" onClick={onUnswap}>Undo</Button></div>
          ) : (
            <>
              <Button variant="primary" className="h-16 w-full text-xl" onClick={onStart}>{t.kind === 'ice' || t.kind === 'cardio' ? 'Log session' : 'Start session'}</Button>
              <button onClick={onSwap} className="mt-2 h-12 w-full text-sm text-mute">Swap for rest today</button>
            </>
          )}
        </div>
      </Card>
    </motion.div>
  )
}
export { ANIM }
