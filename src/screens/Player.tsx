import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Figure } from '../components/Figure'
import { Button, Pill, Ring, Scale } from '../components/ui'
import { EX } from '../data/exercises'
import type { SessionTemplate } from '../data/types'
import { XP } from '../data/rewards'
import { fmtClock } from '../lib/dates'
import { db, type ExerciseResult, type SessionLog } from '../lib/db'
import { beep, buzz, finish, tick, unlockAudio } from '../lib/feedback'
import { buildSteps, isDeload, measureText, type Step } from '../lib/schedule'
import type { Data } from '../lib/useData'

type Phase = 'intro' | 'work' | 'rest' | 'end'
interface Rec { actual?: number; skipped?: boolean; pain?: number }

function useWakeLock(on: boolean) {
  useEffect(() => {
    if (!on || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | undefined
    navigator.wakeLock.request('screen').then((l) => { lock = l }).catch(() => {})
    return () => { void lock?.release().catch(() => {}) }
  }, [on])
}

export function Player({ template, date, data, withCatchUp, onClose, onSaved }: {
  template: SessionTemplate; date: string; data: Data; withCatchUp: boolean; onClose: () => void; onSaved: (log: SessionLog) => void
}) {
  const ctx = { date, settings: data.settings, exState: data.exState, jumpsBlocked: data.jumpsBlocked }
  const [steps, setSteps] = useState<Step[]>(() => buildSteps(template, ctx, withCatchUp))
  const [i, setI] = useState(0)
  const [phase, setPhase] = useState<Phase>('intro')
  const [recs, setRecs] = useState<Record<string, Rec>>({})
  const [toast, setToast] = useState<string>()
  const mobility = template.kind === 'mobility'
  const step = steps[i]
  const next = steps[i + 1]
  useWakeLock(phase === 'work' || phase === 'rest')

  const say = (t: string) => { setToast(t); setTimeout(() => setToast(undefined), 2600) }
  const rec = (patch: Rec) => setRecs((r) => ({ ...r, [step.key]: { ...r[step.key], ...patch } }))

  const advance = () => {
    if (phase !== 'work') return
    if (i + 1 >= steps.length) { setPhase('end'); finish(); buzz([60, 40, 60]); return }
    const restAfter = !mobility && step.section !== 'warm-up'
    if (restAfter || mobility) setPhase('rest')
    else { setI(i + 1); setPhase('work') }
  }
  const afterRest = () => { setI((n) => Math.min(n + 1, steps.length - 1)); setPhase('work') }

  const harder = async () => {
    const id = step.exercise.id
    const cur = data.exState[id]?.factor ?? 1
    await db.exState.put({ ...data.exState[id], exercise: id, factor: Math.min(1.6, +(cur * 1.1).toFixed(2)) })
    say('Noted. A little more next time.')
  }
  const tooHard = async () => {
    const origin = step.swappedFrom ?? step.exercise
    const alt = step.exercise.kneeFriendly ? EX[step.exercise.kneeFriendly] : undefined
    if (alt) {
      await db.exState.put({ ...data.exState[step.exercise.id], exercise: step.exercise.id, easier: true })
      setSteps((s) => s.map((x, k) => (k >= i && x.exercise.id === step.exercise.id ? { ...x, exercise: alt, measure: alt.measure.kind === x.measure.kind ? x.measure : alt.measure, swappedFrom: origin, swapReason: 'Switched to an easier version' } : x)))
      say(`Switched to ${alt.name}.`)
    } else {
      const cur = data.exState[step.exercise.id]?.factor ?? 1
      await db.exState.put({ ...data.exState[step.exercise.id], exercise: step.exercise.id, factor: Math.max(0.5, +(cur * 0.85).toFixed(2)) })
      setSteps((s) => s.map((x, k) => (k >= i && x.exercise.id === step.exercise.id ? { ...x, measure: x.measure.kind === 'reps' ? { ...x.measure, reps: Math.max(1, Math.round(x.measure.reps * 0.75)) } : { ...x.measure, seconds: Math.max(10, Math.round(x.measure.seconds * 0.75)) } } : x)))
      say('Eased off. Smaller target from now on.')
    }
  }

  if (phase === 'intro') return <Intro template={template} steps={steps} date={date} onStart={() => { unlockAudio(); setPhase('work') }} onClose={onClose} />
  if (phase === 'end' || !step) return <End template={template} steps={steps} recs={recs} date={date} withCatchUp={withCatchUp} data={data} onClose={onClose} onSaved={onSaved} />

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-ink safe-top safe-bottom">
      <div className="flex items-center gap-3 px-5">
        <button onClick={onClose} aria-label="Close session" className="grid h-12 w-12 place-items-center rounded-2xl bg-panel-2 text-xl">×</button>
        <div className="flex-1">
          <div className="h-1.5 overflow-hidden rounded-full bg-panel-2"><div className="h-full bg-accent transition-all" style={{ width: `${(i / steps.length) * 100}%` }} /></div>
          <p className="mt-1.5 text-xs text-mute">
            {step.section === 'warm-up' ? 'Warm-up' : step.section === 'catch-up' ? 'Catch-up' : mobility ? template.title : `Round ${step.round} of ${step.rounds}`} · {i + 1}/{steps.length}
          </p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {phase === 'work' ? (
          <motion.div key={step.key} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.22 }} className="flex min-h-0 flex-1 flex-col">
            <Work step={step} rec={recs[step.key]} onRec={rec} onDone={advance} restSeconds={data.settings.restSeconds}
              onSkip={() => { rec({ skipped: true }); advance() }} onHarder={harder} onTooHard={tooHard} />
          </motion.div>
        ) : (
          <motion.div key={`rest-${step.key}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex min-h-0 flex-1 flex-col">
            <Rest seconds={mobility ? 6 : data.settings.restSeconds} next={next} mobility={mobility} pain={recs[step.key]?.pain} onPain={(p) => rec({ pain: p })} onDone={afterRest} />
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} role="status"
            className="pointer-events-none fixed inset-x-6 bottom-28 rounded-2xl bg-panel-2 border border-line px-4 py-3 text-center text-sm">{toast}</motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Intro({ template, steps, date, onStart, onClose }: { template: SessionTemplate; steps: Step[]; date: string; onStart: () => void; onClose: () => void }) {
  const uniq = useMemo(() => {
    const seen = new Map<string, Step>()
    for (const s of steps) if (!seen.has(`${s.section}-${s.exercise.id}`)) seen.set(`${s.section}-${s.exercise.id}`, s)
    return [...seen.values()]
  }, [steps])
  const swaps = uniq.filter((s) => s.swappedFrom)
  const rounds = steps.find((s) => s.section === 'main')?.rounds ?? 1
  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-ink safe-top safe-bottom">
      <div className="flex-1 overflow-y-auto px-5 pb-4">
        <button onClick={onClose} aria-label="Back" className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-panel-2 text-xl">←</button>
        <h1 className="num text-4xl font-bold leading-none">{template.title}</h1>
        <p className="mt-2 text-mute">{template.summary}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Pill tone="accent">{template.minutes[0]}–{template.minutes[1]} min</Pill>
          {template.kind !== 'mobility' && <Pill>{rounds} round{rounds > 1 ? 's' : ''}</Pill>}
          {isDeload(date) && <Pill tone="cyan">Deload week: volume halved</Pill>}
        </div>
        {swaps.length > 0 && (
          <div className="mt-4 rounded-2xl border border-warn/30 bg-warn/10 p-4 text-sm text-warn">
            <p className="font-semibold">Knee-friendly swaps today</p>
            <ul className="mt-1 space-y-0.5 text-warn/90">{swaps.map((s) => <li key={s.key}>{s.swappedFrom!.name} → {s.exercise.name}</li>)}</ul>
          </div>
        )}
        <ol className="mt-5 space-y-2">
          {uniq.map((s) => (
            <li key={s.key} className="flex items-center gap-3 rounded-2xl bg-panel p-2 pr-4">
              <Figure animation={s.exercise.animation} paused className="h-16 w-20 shrink-0 rounded-xl bg-panel-2" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{s.exercise.name}</p>
                <p className="text-sm text-mute">{s.section === 'warm-up' ? 'Warm-up · ' : s.section === 'catch-up' ? 'Catch-up · ' : ''}{measureText(s.exercise.measure.kind === 'time' && s.side ? { ...s.exercise.measure } : s.measure)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="px-5 pt-3"><Button variant="primary" className="w-full text-lg h-14" onClick={onStart}>Start session</Button></div>
    </div>
  )
}

function Work({ step, rec, onRec, onDone, onSkip, onHarder, onTooHard }: {
  step: Step; rec?: Rec; onRec: (r: Rec) => void; onDone: () => void; onSkip: () => void; onHarder: () => void; onTooHard: () => void; restSeconds: number
}) {
  const m = step.measure
  const timed = m.kind === 'time'
  const total = timed ? m.seconds : 0
  const [left, setLeft] = useState(total)
  const [lead, setLead] = useState(0)
  const [running, setRunning] = useState(false)
  const endAt = useRef(0)
  const reps = m.kind === 'reps' ? m.reps : 0
  const actual = rec?.actual ?? (timed ? undefined : reps)

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      const now = Date.now()
      if (lead > 0) {
        const l = Math.ceil((endAt.current - now) / 1000)
        if (l <= 0) { setLead(0); endAt.current = now + total * 1000; beep(1046, 160) } else if (l !== lead) { setLead(l); tick() }
        return
      }
      const l = Math.max(0, (endAt.current - now) / 1000)
      setLeft(l)
      if (l <= 3.05 && l > 0 && Math.ceil(l) !== Math.ceil(l + 0.25)) tick()
      if (l <= 0) { setRunning(false); onRec({ actual: total }); finish(); buzz([80, 50, 80]); onDone() }
    }, 250)
    return () => clearInterval(id)
  }, [running, lead, total, onDone, onRec])

  const start = () => { unlockAudio(); setLead(3); endAt.current = Date.now() + 3000; setRunning(true); tick() }
  const pause = () => { setRunning(false); setLead(0) }
  const resume = () => { endAt.current = Date.now() + left * 1000; setRunning(true) }
  const stopEarly = () => { setRunning(false); onRec({ actual: Math.round(total - left) }); onDone() }

  return (
    <div className="flex min-h-0 flex-1 flex-col px-5">
      <div className="relative min-h-0 flex-1">
        <Figure animation={step.exercise.animation} mirror={step.side === 'left'} className="absolute inset-0 h-full w-full" label={step.exercise.name} />
        {step.side && <span className="absolute left-0 top-2"><Pill tone="cyan">{step.side === 'left' ? 'Left side' : 'Right side'}</Pill></span>}
      </div>
      <div className="pt-2">
        <h2 className="num text-[34px] font-bold leading-none">{step.exercise.name}</h2>
        <p className="mt-2 text-[15px] leading-snug text-soft">{step.exercise.cue}</p>
        {step.swappedFrom && <p className="mt-1.5 text-xs text-warn">{step.swapReason}: replaces {step.swappedFrom.name}.</p>}
      </div>

      <div className="mt-4 flex items-center justify-between gap-4">
        {timed ? (
          <Ring pct={running || left < total ? left / total : 1} size={112} stroke={9}>
            <span className="num text-4xl font-bold">{lead > 0 ? lead : fmtClock(Math.ceil(left))}</span>
          </Ring>
        ) : (
          <div className="flex items-center gap-2">
            <button aria-label="One fewer rep" onClick={() => onRec({ actual: Math.max(0, (actual ?? reps) - 1) })} className="grid h-12 w-12 place-items-center rounded-2xl bg-panel-2 text-2xl">−</button>
            <div className="w-24 text-center">
              <div className="num text-6xl font-bold leading-none text-accent">{actual}</div>
              <div className="text-xs text-mute">{m.kind === 'reps' && m.perSide ? 'reps each side' : 'reps'}{m.kind === 'reps' && m.holdSeconds ? `, ${m.holdSeconds} s hold` : ''}</div>
            </div>
            <button aria-label="One more rep" onClick={() => onRec({ actual: (actual ?? reps) + 1 })} className="grid h-12 w-12 place-items-center rounded-2xl bg-panel-2 text-2xl">+</button>
          </div>
        )}
        <div className="flex flex-col gap-2 text-sm">
          <button onClick={onHarder} className="h-12 rounded-2xl bg-panel-2 px-4 text-soft">Harder</button>
          <button onClick={onTooHard} className="h-12 rounded-2xl bg-panel-2 px-4 text-soft">Too hard</button>
        </div>
      </div>

      <div className="mt-4 flex gap-3">
        <Button variant="ghost" onClick={onSkip} className="w-24">Skip</Button>
        {timed ? (
          running ? (
            <><Button className="flex-1 h-14" onClick={pause}>Pause</Button><Button className="h-14" onClick={stopEarly}>Stop</Button></>
          ) : (
            <Button variant="primary" className="flex-1 h-14 text-lg" onClick={left < total ? resume : start}>{left < total ? 'Resume' : `Start ${fmtClock(total)}`}</Button>
          )
        ) : (
          <Button variant="primary" className="flex-1 h-14 text-lg" onClick={() => { onRec({ actual }); onDone() }}>Done set</Button>
        )}
      </div>
    </div>
  )
}

function Rest({ seconds, next, mobility, pain, onPain, onDone }: { seconds: number; next?: Step; mobility: boolean; pain?: number; onPain: (n: number) => void; onDone: () => void }) {
  const [left, setLeft] = useState(seconds)
  const [extra, setExtra] = useState(0)
  const end = useRef(Date.now() + seconds * 1000)
  const fired = useRef(false)
  const finishRest = () => { if (fired.current) return; fired.current = true; onDone() }
  useEffect(() => {
    const id = setInterval(() => {
      const l = Math.max(0, (end.current - Date.now()) / 1000)
      setLeft(l)
      if (Math.ceil(l) <= 3 && Math.ceil(l) > 0 && Math.abs(l - Math.round(l)) < 0.13) tick()
      if (l <= 0) { clearInterval(id); beep(1046, 160); buzz(40); finishRest() }
    }, 250)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [extra])
  const add = () => { end.current += 15000; setExtra((e) => e + 1) }

  return (
    <div className="flex flex-1 flex-col px-5 pt-4">
      <p className="text-sm text-mute">{mobility ? 'Get into position' : 'Rest'}</p>
      <div className="mt-2 flex items-center gap-5">
        <Ring pct={left / (seconds + extra * 15)} size={120} stroke={9}><span className="num text-5xl font-bold">{Math.ceil(left)}</span></Ring>
        {next && (
          <div className="min-w-0 flex-1">
            <p className="text-xs uppercase tracking-wide text-mute">Next</p>
            <p className="num text-2xl font-bold leading-tight">{next.exercise.name}</p>
            <p className="text-sm text-soft">{measureText(next.measure, next.side)}</p>
          </div>
        )}
      </div>
      {next && <Figure animation={next.exercise.animation} mirror={next.side === 'left'} className="mx-auto mt-2 h-36 w-full max-w-xs opacity-80" />}
      <div className="mt-auto">
        {!mobility && (
          <div className="mb-4">
            <p className="mb-2 text-sm text-soft">Knee or ankle pain in that set? <span className="text-mute">0 = none</span></p>
            <Scale value={pain} onChange={onPain} label="Knee or ankle pain, 0 to 10" />
            {pain !== undefined && pain > 3 && <p className="mt-2 text-sm text-warn">Thanks for being honest. You’ll get the easier version next time. Ease off or skip if it hurts now.</p>}
          </div>
        )}
        <div className="flex gap-3">
          <Button className="flex-1 h-14" onClick={add}>+15 s</Button>
          <Button variant="primary" className="flex-1 h-14 text-lg" onClick={finishRest}>{mobility ? 'Ready' : 'Skip rest'}</Button>
        </div>
      </div>
    </div>
  )
}

function End({ template, steps, recs, date, withCatchUp, data, onClose, onSaved }: {
  template: SessionTemplate; steps: Step[]; recs: Record<string, Rec>; date: string; withCatchUp: boolean; data: Data; onClose: () => void; onSaved: (l: SessionLog) => void
}) {
  const [rpe, setRpe] = useState<number>()
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const results: ExerciseResult[] = steps.map((s) => {
    const r = recs[s.key] ?? {}
    return {
      exercise: s.exercise.id,
      label: `${s.section === 'catch-up' ? 'Catch-up: ' : ''}${s.exercise.name}${s.side ? ` (${s.side})` : ''}`,
      target: measureText(s.measure, s.side),
      unit: s.measure.kind === 'reps' ? 'reps' : 's',
      actual: r.skipped ? 0 : r.actual ?? (s.measure.kind === 'reps' ? s.measure.reps : s.measure.seconds),
      skipped: r.skipped, pain: r.pain,
    }
  })
  const done = results.filter((r) => !r.skipped).length
  const allSets = done === results.length
  const painVals = results.map((r) => r.pain).filter((p): p is number => p !== undefined)
  const painMax = painVals.length ? Math.max(...painVals) : template.kind === 'mobility' ? undefined : 0
  const base = template.kind === 'mobility' ? XP.mobility : XP.workout
  const share = results.length ? done / results.length : 0
  const xp = Math.round(base * (allSets ? 1 + XP.bonus : share >= 0.5 ? 1 : 0.5)) + (withCatchUp ? XP["catch-up"] : 0)

  const save = async () => {
    setSaving(true)
    // Pain above 3 means the easier variant next time
    for (const s of steps) {
      const p = recs[s.key]?.pain
      if (p !== undefined && p > 3) {
        const origin = s.swappedFrom ?? s.exercise
        if (origin.kneeFriendly && !s.swappedFrom) await db.exState.put({ ...data.exState[origin.id], exercise: origin.id, easier: true })
        else await db.exState.put({ ...data.exState[s.exercise.id], exercise: s.exercise.id, factor: Math.max(0.5, (data.exState[s.exercise.id]?.factor ?? 1) * 0.85) })
      }
    }
    const log: SessionLog = {
      date, sessionId: template.id, kind: template.kind, title: template.title, completedAt: new Date().toISOString(),
      xp, allSets, rpe, note: note.trim() || undefined, results, painMax, deload: isDeload(date), catchUp: withCatchUp || undefined,
    }
    log.id = await db.logs.add(log)
    onSaved(log)
  }

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-ink safe-top safe-bottom">
      <div className="flex-1 overflow-y-auto px-5">
        <p className="text-sm text-mute">Session complete</p>
        <h1 className="num text-5xl font-bold leading-none">Nice work.</h1>
        <div className="mt-5 grid grid-cols-3 gap-2">
          <Stat value={`+${xp}`} label="XP" accent />
          <Stat value={`${done}/${results.length}`} label="sets" />
          <Stat value={painMax === undefined ? '–' : String(painMax)} label="max pain" warn={(painMax ?? 0) > 3} />
        </div>
        {allSets && <p className="mt-2 text-sm text-accent">Every set done: +20% bonus.</p>}
        {template.kind !== 'mobility' || true ? (
          <div className="mt-6">
            <p className="mb-2 text-sm text-soft">How hard was it overall? <span className="text-mute">1 easy – 10 max</span></p>
            <Scale value={rpe} onChange={setRpe} from={1} to={10} label="Rate of perceived effort" />
          </div>
        ) : null}
        <label className="mt-5 block text-sm text-soft" htmlFor="note">Note <span className="text-mute">(optional, e.g. how the knee felt)</span></label>
        <textarea id="note" value={note} onChange={(e) => setNote(e.target.value)} rows={3}
          className="mt-2 w-full rounded-2xl border border-line bg-panel p-3 text-base text-white outline-none focus:border-accent-2" />
        <details className="mt-4 rounded-2xl bg-panel p-4 text-sm">
          <summary className="cursor-pointer text-soft">Set by set</summary>
          <ul className="mt-2 space-y-1 text-mute">
            {results.map((r, k) => <li key={k} className="flex justify-between gap-3"><span className="truncate">{r.label}</span><span className="num shrink-0 text-soft">{r.skipped ? 'skipped' : `${r.actual} ${r.unit}`}{r.pain ? ` · pain ${r.pain}` : ''}</span></li>)}
          </ul>
        </details>
      </div>
      <div className="flex gap-3 px-5 pt-3">
        <Button variant="ghost" onClick={onClose}>Discard</Button>
        <Button variant="primary" className="flex-1 h-14 text-lg" disabled={saving} onClick={save}>Save session</Button>
      </div>
    </div>
  )
}

export function Stat({ value, label, accent, warn }: { value: string; label: string; accent?: boolean; warn?: boolean }) {
  return (
    <div className="rounded-2xl bg-panel p-3 text-center">
      <div className={`num text-3xl font-bold ${accent ? 'text-accent' : warn ? 'text-warn' : ''}`}>{value}</div>
      <div className="text-xs text-mute">{label}</div>
    </div>
  )
}
