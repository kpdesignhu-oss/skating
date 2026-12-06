import { useState } from 'react'
import { Button, Pill, Scale } from '../components/ui'
import type { SessionTemplate } from '../data/types'
import { XP } from '../data/rewards'
import { db, type SessionLog } from '../lib/db'
import { buzz } from '../lib/feedback'
import { isDeload } from '../lib/schedule'

/** Logging screen for ice (checklist) and cardio sessions. */
export function LogSession({ template, date, onClose, onSaved }: { template: SessionTemplate; date: string; onClose: () => void; onSaved: (l: SessionLog) => void }) {
  const ice = template.kind === 'ice'
  const [ticked, setTicked] = useState<string[]>([])
  const [minutes, setMinutes] = useState(template.minutes[0])
  const [type, setType] = useState(template.id === 'walk' ? 'Walk' : 'Walk')
  const [km, setKm] = useState('')
  const [pain, setPain] = useState<number>()
  const [rpe, setRpe] = useState<number>()
  const [note, setNote] = useState('')
  const blocks = template.blocks ?? []
  const allSets = ice ? ticked.length === blocks.length : minutes >= template.minutes[0]
  const base = ice ? XP.ice : XP.cardio
  const xp = Math.round(base * (allSets ? 1 + XP.bonus : 1))

  const save = async () => {
    const log: SessionLog = {
      date, sessionId: template.id, kind: template.kind, title: template.title, completedAt: new Date().toISOString(), xp, allSets,
      minutes, rpe, note: note.trim() || undefined, painMax: pain ?? 0, deload: isDeload(date),
      blocks: ice ? ticked : undefined, cardioType: ice ? undefined : type, distanceKm: km ? Number(km.replace(',', '.')) || undefined : undefined,
    }
    log.id = await db.logs.add(log)
    onSaved(log)
  }

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-ink safe-top safe-bottom">
      <div className="flex-1 overflow-y-auto px-5 pb-4">
        <button onClick={onClose} aria-label="Back" className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-panel-2 text-xl">←</button>
        <h1 className="num text-4xl font-bold leading-none">{template.title}</h1>
        <p className="mt-2 text-mute">{template.summary}</p>
        <div className="mt-3"><Pill tone="accent">{template.minutes[0]}–{template.minutes[1]} min</Pill></div>

        {ice && (
          <ul className="mt-5 space-y-2">
            {blocks.map((b) => {
              const on = ticked.includes(b.id)
              return (
                <li key={b.id}>
                  <button aria-pressed={on} onClick={() => { buzz(12); setTicked((t) => (on ? t.filter((x) => x !== b.id) : [...t, b.id])) }}
                    className={`flex min-h-14 w-full items-center gap-3 rounded-2xl border px-4 text-left transition-colors ${on ? 'border-accent/50 bg-accent/10' : 'border-line bg-panel'}`}>
                    <span className={`grid h-7 w-7 place-items-center rounded-full border-2 text-sm font-bold ${on ? 'border-accent bg-accent text-ink' : 'border-line'}`}>{on ? '✓' : ''}</span>
                    <span className="flex-1">{b.label}</span>
                    <span className="num text-mute">{b.minutes} min</span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        {!ice && (
          <div className="mt-5">
            <p className="mb-2 text-sm text-soft">Type</p>
            <div className="grid grid-cols-3 gap-2">
              {['Walk', 'Run', 'Bike'].map((t) => (
                <button key={t} aria-pressed={type === t} onClick={() => setType(t)} className={`h-12 rounded-2xl border ${type === t ? 'border-accent bg-accent text-ink font-semibold' : 'border-line bg-panel-2'}`}>{t}</button>
              ))}
            </div>
            <label htmlFor="km" className="mt-4 block text-sm text-soft">Distance in km <span className="text-mute">(optional)</span></label>
            <input id="km" inputMode="decimal" value={km} onChange={(e) => setKm(e.target.value)} placeholder="e.g. 3.5"
              className="mt-2 h-12 w-full rounded-2xl border border-line bg-panel px-4 text-base outline-none focus:border-accent-2" />
          </div>
        )}

        <div className="mt-5">
          <p className="mb-2 text-sm text-soft">Total time</p>
          <div className="flex items-center gap-3">
            <button aria-label="5 minutes less" onClick={() => setMinutes((m) => Math.max(5, m - 5))} className="grid h-12 w-12 place-items-center rounded-2xl bg-panel-2 text-2xl">−</button>
            <div className="flex-1 text-center"><span className="num text-5xl font-bold text-accent">{minutes}</span><span className="ml-1 text-mute">min</span></div>
            <button aria-label="5 minutes more" onClick={() => setMinutes((m) => m + 5)} className="grid h-12 w-12 place-items-center rounded-2xl bg-panel-2 text-2xl">+</button>
          </div>
        </div>
        <div className="mt-5">
          <p className="mb-2 text-sm text-soft">Knee or ankle pain? <span className="text-mute">0 = none</span></p>
          <Scale value={pain} onChange={setPain} label="Knee or ankle pain, 0 to 10" />
        </div>
        <div className="mt-5">
          <p className="mb-2 text-sm text-soft">Effort <span className="text-mute">1 easy – 10 max</span></p>
          <Scale value={rpe} onChange={setRpe} from={1} to={10} label="Rate of perceived effort" />
        </div>
        <label className="mt-5 block text-sm text-soft" htmlFor="lnote">Note <span className="text-mute">(optional)</span></label>
        <textarea id="lnote" rows={2} value={note} onChange={(e) => setNote(e.target.value)} className="mt-2 w-full rounded-2xl border border-line bg-panel p-3 text-base outline-none focus:border-accent-2" />
      </div>
      <div className="flex gap-3 px-5 pt-3">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button variant="primary" className="flex-1 h-14 text-lg" onClick={save}>Save · +{xp} XP</Button>
      </div>
    </div>
  )
}
