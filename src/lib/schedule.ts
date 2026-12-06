import { EX } from '../data/exercises'
import { CATCH_UP, MAIN_START, PHASES, SESSIONS, WARM_UP } from '../data/plan'
import type { Exercise, Measure, PhaseRule, SessionItem, SessionTemplate, Weekday } from '../data/types'
import { addDays, daysBetween, mondayOf, weekday } from './dates'
import type { ExerciseState, SessionLog, Settings } from './db'

export const PLAN_START = PHASES[0].from
export const PLAN_END = PHASES[PHASES.length - 1].to

export function phaseFor(date: string): PhaseRule | undefined {
  return PHASES.find((p) => date >= p.from && date <= p.to)
}

/** Week number of the main plan (1-based), or 0 before it starts. */
export function mainWeek(date: string) {
  const d = daysBetween(MAIN_START, date)
  return d < 0 ? 0 : Math.floor(d / 7) + 1
}
export const isDeload = (date: string) => {
  const w = mainWeek(date)
  return w > 0 && w % 4 === 0 && date <= PLAN_END
}

export interface Planned { date: string; session: SessionTemplate }

/** Key sessions planned on a date, after the user's day moves. */
export function plannedOn(date: string, settings: Settings): Planned[] {
  const phase = phaseFor(date)
  if (!phase) return []
  const wd = weekday(date)
  const out: Planned[] = []
  for (const [day, ids] of Object.entries(phase.week)) {
    for (const id of ids ?? []) {
      const moved = settings.moves[id]
      const target = (moved ?? Number(day)) as Weekday
      if (target === wd) out.push({ date, session: SESSIONS[id] })
    }
  }
  return out
}

export function dailyOn(date: string): SessionTemplate[] {
  return (phaseFor(date)?.daily ?? []).map((id) => SESSIONS[id])
}

/** First Saturday of a month, from January, is test day. */
export function isTestDay(date: string) {
  return date >= MAIN_START && date <= PLAN_END && weekday(date) === 5 && Number(date.slice(8)) <= 7
}

export function plannedInWeek(monday: string, settings: Settings): Planned[] {
  const out: Planned[] = []
  for (let i = 0; i < 7; i++) out.push(...plannedOn(addDays(monday, i), settings))
  return out
}

/** Jumps are removed for a week after pain above 3 in two key sessions in a row. */
export function jumpsBlockedUntil(logs: SessionLog[]): string | undefined {
  const key = logs.filter((l) => SESSIONS[l.sessionId]?.key).sort((a, b) => a.completedAt.localeCompare(b.completedAt))
  let until: string | undefined
  for (let i = 1; i < key.length; i++) {
    if ((key[i].painMax ?? 0) > 3 && (key[i - 1].painMax ?? 0) > 3) until = addDays(key[i].date, 7)
  }
  return until
}

export interface Ctx {
  date: string
  settings: Settings
  exState: Record<string, ExerciseState>
  jumpsBlocked: boolean
}

export interface Step {
  key: string
  exercise: Exercise
  measure: Measure
  side?: 'left' | 'right'
  round: number
  rounds: number
  section: 'warm-up' | 'main' | 'catch-up'
  swappedFrom?: Exercise
  swapReason?: string
}

function choose(ex: Exercise, ctx: Ctx, phase?: PhaseRule): { ex: Exercise; from?: Exercise; why?: string } {
  const alt = ex.kneeFriendly ? EX[ex.kneeFriendly] : undefined
  if (!alt) return { ex }
  if (ex.jump && (!phase || phase.jumps === 'none')) return { ex: alt, from: ex, why: 'No jumps in this phase' }
  if (ex.jump && ctx.jumpsBlocked) return { ex: alt, from: ex, why: 'Jumps paused for a week after knee or ankle pain' }
  if (ctx.settings.kneeCaution) return { ex: alt, from: ex, why: 'Knee caution is on' }
  if (ctx.exState[ex.id]?.easier) return { ex: alt, from: ex, why: 'Easier version after knee pain last time' }
  return { ex }
}

function scale(m: Measure, f: number, isMobility: boolean): Measure {
  if (isMobility || f === 1) return m
  if (m.kind === 'reps') return { ...m, reps: Math.max(1, Math.round(m.reps * f)) }
  return { ...m, seconds: Math.max(10, Math.round((m.seconds * f) / 5) * 5), rightSeconds: m.rightSeconds && Math.round((m.rightSeconds * f) / 5) * 5 }
}

function expand(items: SessionItem[], rounds: number, section: Step['section'], factor: number, ctx: Ctx, phase?: PhaseRule): Step[] {
  const steps: Step[] = []
  for (let r = 1; r <= rounds; r++) {
    for (const it of items) {
      const base = EX[it.exercise]
      const pick = choose(base, ctx, phase)
      const ex = pick.ex
      const own = ctx.exState[ex.id]?.factor ?? 1
      const m0 = it.measure && !pick.from ? it.measure : ex.measure
      const m = scale(m0, factor * own, ex.category === 'mobility')
      const common = { exercise: ex, round: r, rounds, section, swappedFrom: pick.from, swapReason: pick.why }
      if (m.kind === 'time' && m.perSide) {
        steps.push({ ...common, key: `${section}-${r}-${ex.id}-L`, measure: { ...m, perSide: false }, side: 'left' })
        steps.push({ ...common, key: `${section}-${r}-${ex.id}-R`, measure: { kind: 'time', seconds: m.rightSeconds ?? m.seconds }, side: 'right' })
      } else steps.push({ ...common, key: `${section}-${r}-${ex.id}`, measure: m })
    }
  }
  return steps
}

export function buildSteps(t: SessionTemplate, ctx: Ctx, withCatchUp = false): Step[] {
  const phase = phaseFor(ctx.date)
  const deload = isDeload(ctx.date)
  let rounds = t.rounds ?? 1
  if (t.id === 'workout-a' || t.id === 'workout-b') rounds = phase?.rounds ?? rounds
  let factor = t.kind === 'workout' && t.id !== 'light-strength' ? phase?.repFactor ?? 1 : 1
  if (deload && t.kind === 'workout') {
    rounds = Math.max(1, Math.ceil(rounds / 2))
    factor *= 0.75
  }
  const steps: Step[] = []
  if (t.warmUp) steps.push(...expand(WARM_UP, 1, 'warm-up', 1, ctx, phase))
  steps.push(...expand(t.items ?? [], rounds, 'main', factor, ctx, phase))
  if (withCatchUp) steps.push(...expand(CATCH_UP.items ?? [], CATCH_UP.rounds ?? 1, 'catch-up', 1, ctx, phase))
  return steps
}

export function measureText(m: Measure, side?: string) {
  if (m.kind === 'reps') {
    const hold = m.holdSeconds ? ` × ${m.holdSeconds} s hold` : ''
    return `${m.reps}${m.perSide ? ' each side' : ''}${hold}`
  }
  const s = m.seconds >= 60 && m.seconds % 60 === 0 ? `${m.seconds / 60} min` : `${m.seconds} s`
  return side ? `${s}, ${side} side` : `${s}${m.perSide ? ' each side' : ''}`
}

export function weekStart(date: string) {
  return mondayOf(date)
}
