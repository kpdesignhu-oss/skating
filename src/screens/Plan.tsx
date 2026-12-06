import { useState } from 'react'
import { Button, Card, Pill, ScreenTitle } from '../components/ui'
import { MAIN_START, PHASES, SESSIONS } from '../data/plan'
import type { PhaseRule, Weekday } from '../data/types'
import { DAY_NAMES, DAY_SHORT, fmtShort, addDays, mondayOf } from '../lib/dates'
import { saveSettings } from '../lib/db'
import { isDeload, phaseFor } from '../lib/schedule'
import type { Data } from '../lib/useData'

export function Plan({ data }: { data: Data }) {
  const { today, settings } = data
  const current = phaseFor(today) ?? PHASES[0]
  const [view, setView] = useState<PhaseRule>(current)
  const [moving, setMoving] = useState<string>()
  const week = Array.from({ length: 7 }, (_, d) => d as Weekday)
  const dayOf = (id: string, def: number) => (settings.moves[id] ?? def) as Weekday
  const entries = Object.entries(view.week).flatMap(([d, ids]) => (ids ?? []).map((id) => ({ id, day: dayOf(id, Number(d)) })))

  const move = async (day: Weekday) => {
    if (!moving) return
    await saveSettings({ moves: { ...settings.moves, [moving]: day } })
    setMoving(undefined)
  }

  const deloads: string[] = []
  for (let m = MAIN_START; m <= PHASES[PHASES.length - 1].to; m = addDays(m, 7)) if (isDeload(m)) deloads.push(m)

  return (
    <div>
      <ScreenTitle title="Plan" sub="Phases switch automatically by date. Tap a session to move it to another day." />
      <div className="-mx-5 mb-4 flex gap-2 overflow-x-auto px-5 pb-1" role="tablist" aria-label="Phases">
        {PHASES.map((p) => (
          <button key={p.id} role="tab" aria-selected={view.id === p.id} onClick={() => setView(p)}
            className={`h-11 shrink-0 rounded-full px-4 text-sm border ${view.id === p.id ? 'border-accent bg-accent text-ink font-semibold' : 'border-line bg-panel text-soft'}`}>
            {p.label.split(':')[0]}{p.id === current.id ? ' •' : ''}
          </button>
        ))}
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-2">
          <p className="num text-2xl font-bold">{view.label}</p>
          {view.id === current.id && <Pill tone="accent">Now</Pill>}
        </div>
        <p className="mt-1 text-sm text-mute">{fmtShort(view.from)} – {fmtShort(view.to)}</p>
        <p className="mt-3 text-soft">{view.focus}</p>
        <ul className="mt-3 space-y-1.5 text-sm">
          {view.changes.map((c) => <li key={c} className="flex gap-2"><span className="text-accent">•</span><span>{c}</span></li>)}
        </ul>
      </Card>

      <h2 className="mb-2 mt-6 font-semibold">Weekly template</h2>
      {moving && <p className="mb-2 rounded-2xl bg-accent-2/10 p-3 text-sm text-accent-2">Choose a new day for {SESSIONS[moving].title}.</p>}
      <ol className="space-y-2">
        {week.map((d) => {
          const here = entries.filter((e) => e.day === d)
          return (
            <li key={d}>
              <div role={moving ? 'button' : undefined} tabIndex={moving ? 0 : -1} onClick={() => void move(d)} onKeyDown={(e) => e.key === 'Enter' && void move(d)}
                className={`flex min-h-14 items-center gap-3 rounded-2xl border px-4 py-2 ${moving ? 'border-accent-2/50 bg-accent-2/5' : 'border-line bg-panel'}`}>
                <span className="num w-12 text-lg font-semibold text-mute">{DAY_SHORT[d]}</span>
                <div className="flex flex-1 flex-wrap gap-2">
                  {here.length === 0 && <span className="text-sm text-mute">{view.daily?.length ? 'Mobility only' : 'Rest'}</span>}
                  {here.map((e) => (
                    <button key={e.id} onClick={(ev) => { ev.stopPropagation(); setMoving(moving === e.id ? undefined : e.id) }} aria-label={`Move ${SESSIONS[e.id].title}, now on ${DAY_NAMES[d]}`}
                      className={`h-10 rounded-xl px-3 text-sm font-medium ${moving === e.id ? 'bg-accent-2 text-ink' : 'bg-accent/15 text-accent'}`}>
                      {SESSIONS[e.id].short}
                    </button>
                  ))}
                </div>
              </div>
            </li>
          )
        })}
      </ol>
      {Object.keys(settings.moves).length > 0 && <Button variant="ghost" className="mt-2" onClick={() => void saveSettings({ moves: {} })}>Reset to default days</Button>}
      {view.daily?.length ? <p className="mt-3 text-sm text-mute">Plus 10 minutes of mobility every day, right side held twice as long.</p> : null}

      <h2 className="mb-2 mt-6 font-semibold">Deload weeks</h2>
      <Card className="!p-4 text-sm text-soft">
        Every 4th week of the main plan the volume is halved automatically: weeks starting {deloads.map(fmtShort).join(', ')}.
        {isDeload(mondayOf(today)) && <span className="mt-2 block text-accent-2">This is a deload week.</span>}
      </Card>
      <h2 className="mb-2 mt-6 font-semibold">Safety rules</h2>
      <Card className="!p-4 text-sm text-soft space-y-2">
        <p>Knee caution (Settings) swaps every exercise for its knee-friendly version.</p>
        <p>Knee pain above 3 on an exercise gives you the easier version next time.</p>
        <p>Knee or ankle pain in two sessions in a row pauses jumps for a week.</p>
        <p>Jumps start in February at the earliest, and only once the knee has been quiet.</p>
      </Card>
    </div>
  )
}
