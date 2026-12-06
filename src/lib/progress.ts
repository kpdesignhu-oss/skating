import { BADGES, LEVELS } from '../data/rewards'
import { SESSIONS } from '../data/plan'
import { addDays, mondayOf, weekday } from './dates'
import type { RestSwap, SessionLog, Settings, TestResult } from './db'
import { isDeload, PLAN_END, PLAN_START, plannedInWeek, type Planned } from './schedule'

export function levelFor(xp: number) {
  let i = 0
  for (let k = 0; k < LEVELS.length; k++) if (xp >= LEVELS[k].xp) i = k
  const cur = LEVELS[i]
  const next = LEVELS[i + 1]
  const pct = next ? (xp - cur.xp) / (next.xp - cur.xp) : 1
  return { index: i, name: cur.name, next, pct, toNext: next ? next.xp - xp : 0 }
}

export interface PenaltyEntry { date: string; text: string; kind: 'debt' | 'reset' | 'shield-used' | 'shield-earned' | 'cleared' }

export interface Status {
  xp: number
  streak: number
  bestStreak: number
  shields: number
  debt?: { since: string; session: string }
  log: PenaltyEntry[]
  badges: Record<string, string> // id -> date earned
  weeks: { monday: string; planned: number; done: number; swapped: number }[]
  missed: { date: string; sessionId: string }[]
  history: { date: string; streak: number }[]
}

type PlannedState = Planned & { state: 'done' | 'swapped' | 'missed' | 'open' }

/** Everything reward-related is derived from the logs, so it can never drift. */
export function computeStatus(logs: SessionLog[], swaps: RestSwap[], tests: TestResult[], settings: Settings, today: string): Status {
  const xp = logs.reduce((s, l) => s + l.xp, 0)
  const badges: Record<string, string> = {}
  const earn = (id: string, date: string) => { if (!badges[id]) badges[id] = date }
  const log: PenaltyEntry[] = []
  const weeks: Status['weeks'] = []
  const missed: Status['missed'] = []
  const history: Status['history'] = []
  let streak = 0, best = 0, shields = 0, completeWeeks = 0, debt: Status['debt']
  let prevMissedWeek = false
  const usedCatch = new Set<number>()

  const sorted = [...logs].sort((a, b) => a.completedAt.localeCompare(b.completedAt))
  const end = today < PLAN_END ? today : PLAN_END
  for (let mon = mondayOf(PLAN_START); mon <= end; mon = addDays(mon, 7)) {
    const sun = addDays(mon, 6)
    const planned = plannedInWeek(mon, settings).filter((p) => p.date >= PLAN_START)
    const used = new Set<number>()
    const states: PlannedState[] = planned.map((p) => {
      if (swaps.some((s) => s.date === p.date && s.sessionId === p.session.id)) return { ...p, state: 'swapped' }
      const hit = sorted.find((l) => l.id !== undefined && !used.has(l.id) && l.sessionId === p.session.id && l.date >= mon && l.date <= sun)
      if (hit?.id !== undefined) { used.add(hit.id); return { ...p, state: 'done' } }
      return { ...p, state: p.date < today ? 'missed' : 'open' }
    })
    let weekMisses = 0
    for (const s of states) {
      if (s.state === 'done') {
        streak++
        best = Math.max(best, streak)
        history.push({ date: s.date, streak })
      } else if (s.state === 'missed') {
        weekMisses++
        missed.push({ date: s.date, sessionId: s.session.id })
        if (!debt) {
          debt = { since: s.date, session: s.session.short }
          log.push({ date: s.date, kind: 'debt', text: `Missed ${s.session.title}. A 10-minute catch-up is waiting, no stress.` })
        }
        if (weekMisses === 2) {
          if (shields > 0) {
            shields--
            log.push({ date: s.date, kind: 'shield-used', text: 'Busy week. Your Streak Shield took the hit, so your streak is safe.' })
          } else if (streak > 0) {
            log.push({ date: s.date, kind: 'reset', text: `Two sessions missed this week, so the streak of ${streak} resets. Fresh start next session.` })
            streak = 0
            history.push({ date: s.date, streak })
          }
        }
      }
    }
    // A catch-up done on or after the missed day clears the debt
    if (debt) {
      const since = debt.since
      const cu = sorted.find((l) => l.catchUp && l.id !== undefined && !usedCatch.has(l.id) && l.date >= since)
      if (cu?.id !== undefined) {
        usedCatch.add(cu.id)
        log.push({ date: cu.date, kind: 'cleared', text: 'Catch-up done. Debt cleared.' })
        debt = undefined
      }
    }
    const weekOver = sun < today
    const done = states.filter((s) => s.state === 'done').length
    const swapped = states.filter((s) => s.state === 'swapped').length
    if (planned.length) weeks.push({ monday: mon, planned: planned.length, done, swapped })
    if (weekOver && planned.length) {
      if (done + swapped === planned.length) {
        completeWeeks++
        if (completeWeeks % 4 === 0) {
          shields = Math.min(2, shields + 1)
          log.push({ date: sun, kind: 'shield-earned', text: 'Four full weeks. You earned a Streak Shield for a genuinely busy week.' })
          earn('streak-4w', sun)
        }
        if (isDeload(mon)) earn('deload', sun)
      }
      const missedWeek = done === 0 && planned.length > 0
      if (prevMissedWeek && done > 0) earn('comeback', sun)
      prevMissedWeek = missedWeek
    }
    if (streak >= 10) earn('streak-10', history[history.length - 1]?.date ?? mon)
  }

  // Trial complete
  const trialDone = weeks.filter((w) => w.monday < '2026-12-21')
  if (trialDone.length >= 2 && today > '2026-12-20' && trialDone.every((w) => w.done + w.swapped === w.planned)) earn('trial', '2026-12-20')

  // Log-based badges
  let mobility = 0, iceMin = 0, full = 0, km = 0, honest = 0
  for (const l of sorted) {
    if (SESSIONS[l.sessionId]?.key || l.kind === 'mobility') earn('first', l.date)
    if (l.kind === 'mobility') { mobility++; if (mobility === 7) earn('mobility-7', l.date); if (mobility === 30) earn('mobility-30', l.date) }
    if (l.kind === 'ice') { earn('first-ice', l.date); iceMin += l.minutes ?? 0; if (iceMin >= 600) earn('ice-10h', l.date) }
    if (l.kind === 'workout' && l.allSets) { full++; if (full === 5) earn('full-sets', l.date) }
    if (l.kind === 'cardio') { km += l.distanceKm ?? 0; if (km >= 50) earn('distance', l.date) }
    if (l.painMax !== undefined && l.rpe !== undefined) { honest++; if (honest === 20) earn('honest', l.date) }
  }

  // Test badges
  const ts = [...tests].sort((a, b) => a.date.localeCompare(b.date))
  let bestJump = 0
  for (const t of ts) {
    if ((t.wallSit ?? 0) >= 120) earn('iron-legs', t.date)
    if ((t.plank ?? 0) >= 120) earn('plank-2', t.date)
    if ((t.balanceLeft ?? 0) >= 30 && (t.balanceRight ?? 0) >= 30) earn('still', t.date)
    if (t.longJump) { if (bestJump && t.longJump > bestJump) earn('spring', t.date); bestJump = Math.max(bestJump, t.longJump) }
  }
  const march = ts.find((t) => t.date >= '2027-03-01' && t.date <= '2027-03-31')
  if (march && ts[0] && march !== ts[0]) {
    const base = ts[0]
    const ok = (march.wallSit ?? 0) >= 120 && (march.plank ?? 0) >= 120 && (march.balanceLeft ?? 0) >= 30 && (march.balanceRight ?? 0) >= 30 &&
      (!base.longJump || (march.longJump ?? 0) >= base.longJump + 15) && (!base.squatJumps || (march.squatJumps ?? 0) >= base.squatJumps * 1.2) &&
      (!base.run || (march.run ?? 1e9) <= base.run * 0.9) && (!base.rhr || (march.rhr ?? 999) <= base.rhr - 3)
    if (ok) earn('ready', march.date)
  }
  if (today >= '2027-03-22') earn('first-inline', '2027-03-22')

  return { xp, streak, bestStreak: best, shields, debt, log: log.reverse(), badges, weeks, missed, history }
}

export const badgeList = () => BADGES

export function dayIsTraining(logs: SessionLog[], date: string) {
  return logs.some((l) => l.date === date)
}

export { weekday }
