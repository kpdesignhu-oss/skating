import { LineChart } from '../components/Chart'
import { Button, Card, ScreenTitle } from '../components/ui'
import { TESTS } from '../data/tests'
import { addDays, fmtClock, fmtShort, mondayOf, parse, weekday } from '../lib/dates'
import { EX } from '../data/exercises'
import type { Data } from '../lib/useData'
import { PLAN_END, PLAN_START } from '../lib/schedule'

export function Progress({ data, onTest }: { data: Data; onTest: () => void }) {
  const { logs, tests, status, exState } = data
  const ts = [...tests].sort((a, b) => a.date.localeCompare(b.date))
  const sorted = [...logs].sort((a, b) => a.completedAt.localeCompare(b.completedAt))
  let acc = 0
  const byDay = new Map<string, number>()
  for (const l of sorted) { acc += l.xp; byDay.set(l.date, acc) }
  const xpPts = [...byDay.entries()].map(([d, v]) => ({ x: fmtShort(d), y: v }))
  const flags = sorted.filter((l) => (l.painMax ?? 0) > 3).slice(-6).reverse()
  const easier = Object.values(exState).filter((e) => e.easier)

  return (
    <div className="space-y-4">
      <ScreenTitle title="Progress" sub="Every number here comes from what you log." />
      {(flags.length > 0 || easier.length > 0) && (
        <Card className="border-warn/30 !p-4">
          <p className="font-semibold text-warn">Knee and ankle flags</p>
          <ul className="mt-2 space-y-1 text-sm text-soft">
            {flags.map((l) => <li key={l.id}>{fmtShort(l.date)} · {l.title}: pain {l.painMax}/10</li>)}
          </ul>
          {easier.length > 0 && <p className="mt-2 text-sm text-mute">Easier versions in use: {easier.map((e) => EX[e.exercise]?.name ?? e.exercise).join(', ')}. You can reset them in Settings once it feels fine.</p>}
        </Card>
      )}

      <Card>
        <p className="font-semibold">Training days</p>
        <Heatmap dates={new Set(logs.map((l) => l.date))} keyDates={new Set(logs.filter((l) => l.kind !== 'mobility').map((l) => l.date))} today={data.today} />
      </Card>

      <Card>
        <p className="font-semibold">Planned sessions per week</p>
        <div className="mt-3 space-y-2">
          {status.weeks.length === 0 && <p className="text-sm text-mute">Your first week starts on {fmtShort(PLAN_START)}.</p>}
          {status.weeks.map((w) => (
            <div key={w.monday} className="flex items-center gap-3 text-sm">
              <span className="w-14 shrink-0 text-mute">{fmtShort(w.monday)}</span>
              <div className="flex h-6 flex-1 gap-1">
                {Array.from({ length: w.planned }, (_, k) => (
                  <div key={k} className={`flex-1 rounded-md ${k < w.done ? 'bg-accent' : k < w.done + w.swapped ? 'bg-accent-2/50' : 'bg-panel-2'}`} />
                ))}
              </div>
              <span className="num w-10 text-right text-soft">{w.done}/{w.planned}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <p className="font-semibold">XP over time</p>
        <div className="mt-2"><LineChart points={xpPts} /></div>
      </Card>

      <div className="flex items-end justify-between pt-2">
        <h2 className="num text-2xl font-bold">Fitness tests</h2>
        <Button className="!min-h-11" onClick={onTest}>Log tests</Button>
      </div>
      <p className="-mt-2 text-sm text-mute">First Saturday of each month from January. A personal best gets a highlighted dot.</p>
      {TESTS.map((d) => {
        const pts = ts.filter((t) => t[d.key] !== undefined).map((t) => ({ x: fmtShort(t.date), y: t[d.key]! }))
        const tgt = d.target(pts[0]?.y)
        const last = pts[pts.length - 1]?.y
        const prev = pts.slice(0, -1).map((p) => p.y)
        const pb = last !== undefined && prev.length > 0 && (d.lowerIsBetter ? last < Math.min(...prev) : last > Math.max(...prev))
        return (
          <Card key={d.key} className="!p-4">
            <div className="flex items-baseline justify-between gap-2">
              <p className="font-medium">{d.name}</p>
              {pb && <span className="rounded-full bg-accent/15 px-2 py-0.5 text-xs font-semibold text-accent">Personal best</span>}
            </div>
            <LineChart points={pts} target={tgt} unit={d.unit} lowerIsBetter={d.lowerIsBetter} height={120} format={d.input === 'time' ? fmtClock : undefined} />
          </Card>
        )
      })}
    </div>
  )
}

function Heatmap({ dates, keyDates, today }: { dates: Set<string>; keyDates: Set<string>; today: string }) {
  const start = mondayOf(PLAN_START)
  const weeks: string[][] = []
  for (let m = start; m <= PLAN_END; m = addDays(m, 7)) weeks.push(Array.from({ length: 7 }, (_, i) => addDays(m, i)))
  return (
    <div className="mt-3">
      <div className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}>
        {weeks.map((w) => (
          <div key={w[0]} className="grid gap-[3px]">
            {w.map((d) => (
              <div key={d} title={fmtShort(d)} aria-label={`${fmtShort(d)}${dates.has(d) ? ', trained' : ''}`}
                className={`aspect-square rounded-[3px] ${keyDates.has(d) ? 'bg-accent' : dates.has(d) ? 'bg-accent/40' : d > today ? 'bg-panel-2/40' : 'bg-panel-2'} ${d === today ? 'ring-1 ring-accent-2' : ''}`} />
            ))}
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-mute">
        <span>{parse(start).toLocaleDateString('en-GB', { month: 'short' })}</span>
        <span className="flex items-center gap-3"><span className="flex items-center gap-1"><i className="inline-block h-2.5 w-2.5 rounded-sm bg-accent/40" />mobility</span><span className="flex items-center gap-1"><i className="inline-block h-2.5 w-2.5 rounded-sm bg-accent" />session</span></span>
        <span>Mar</span>
      </div>
      <span className="sr-only">{weekday(today)}</span>
    </div>
  )
}
