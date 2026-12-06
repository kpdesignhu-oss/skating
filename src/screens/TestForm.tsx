import { useState } from 'react'
import { Button } from '../components/ui'
import { TESTS } from '../data/tests'
import { XP } from '../data/rewards'
import { db, type TestResult } from '../lib/db'
import { fmtClock } from '../lib/dates'
import type { Data } from '../lib/useData'

const parseTime = (s: string) => {
  const m = s.trim().match(/^(\d+)[:.,](\d{1,2})$/)
  if (m) return Number(m[1]) * 60 + Number(m[2])
  const n = Number(s)
  return Number.isFinite(n) && n > 0 ? n * 60 : undefined
}

export function TestForm({ data, onClose }: { data: Data; onClose: () => void }) {
  const jumpsOff = data.settings.kneeCaution || data.today < '2027-02-01'
  const [vals, setVals] = useState<Record<string, string>>({})
  const first = [...data.tests].sort((a, b) => a.date.localeCompare(b.date))[0]
  const save = async () => {
    const t: TestResult = { date: data.today }
    for (const d of TESTS) {
      const raw = vals[d.key]
      if (!raw) continue
      const v = d.input === 'time' ? parseTime(raw) : Number(raw.replace(',', '.'))
      if (v && Number.isFinite(v)) t[d.key] = v
    }
    await db.tests.add(t)
    await db.logs.add({ date: data.today, sessionId: 'test', kind: 'test', title: 'Monthly fitness test', completedAt: new Date().toISOString(), xp: XP.test, allSets: true, painMax: 0 })
    onClose()
  }
  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-ink safe-top safe-bottom">
      <div className="flex-1 overflow-y-auto px-5 pb-4">
        <button onClick={onClose} aria-label="Back" className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-panel-2 text-xl">←</button>
        <h1 className="num text-4xl font-bold leading-none">Fitness tests</h1>
        <p className="mt-2 text-sm text-mute">Warm up first. Same order, same place each month. Leave anything blank you skipped.</p>
        {jumpsOff && <p className="mt-3 rounded-2xl bg-warn/10 p-3 text-sm text-warn">Jump tests are off while Knee caution is on or before February. That’s fine: they’ll start from your first jump test.</p>}
        <div className="mt-4 space-y-3">
          {TESTS.filter((d) => !(d.jump && jumpsOff)).map((d) => {
            const f = first?.[d.key]
            const tgt = d.target(f)
            return (
              <label key={d.key} className="block rounded-2xl bg-panel p-4">
                <span className="flex items-baseline justify-between gap-2"><span className="font-medium">{d.name}</span><span className="text-xs text-mute">target {tgt ? (d.input === 'time' ? fmtClock(tgt) : `${tgt}${d.unit}`) : d.targetText}</span></span>
                <input inputMode={d.input === 'time' ? 'text' : 'decimal'} placeholder={d.input === 'time' ? 'mm:ss' : d.unit.trim() || 'reps'} value={vals[d.key] ?? ''}
                  onChange={(e) => setVals((v) => ({ ...v, [d.key]: e.target.value }))}
                  className="num mt-2 h-12 w-full rounded-xl border border-line bg-panel-2 px-3 text-2xl outline-none focus:border-accent-2" />
              </label>
            )
          })}
        </div>
      </div>
      <div className="flex gap-3 px-5 pt-3">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button variant="primary" className="h-14 flex-1 text-lg" onClick={save}>Save tests · +{XP.test} XP</Button>
      </div>
    </div>
  )
}
