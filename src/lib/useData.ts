import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useMemo, useState } from 'react'
import { db, DEFAULT_SETTINGS, type ExerciseState } from './db'
import { today as todayIso } from './dates'
import { computeStatus } from './progress'
import { jumpsBlockedUntil } from './schedule'

/** Re-renders at midnight so "today" stays correct in a long-open app. */
export function useToday() {
  const [d, setD] = useState(todayIso())
  useEffect(() => {
    const id = setInterval(() => setD(todayIso()), 60_000)
    const vis = () => setD(todayIso())
    document.addEventListener('visibilitychange', vis)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', vis) }
  }, [])
  return d
}

export function useData() {
  const today = useToday()
  const settingsRow = useLiveQuery(() => db.settings.get('main'), [])
  const logs = useLiveQuery(() => db.logs.toArray(), [])
  const swaps = useLiveQuery(() => db.swaps.toArray(), [])
  const tests = useLiveQuery(() => db.tests.toArray(), [])
  const ex = useLiveQuery(() => db.exState.toArray(), [])
  const settings = useMemo(() => ({ ...DEFAULT_SETTINGS, ...(settingsRow ?? {}) }), [settingsRow])
  const ready = logs !== undefined && swaps !== undefined && tests !== undefined && ex !== undefined
  const exState = useMemo(() => Object.fromEntries((ex ?? []).map((e) => [e.exercise, e])) as Record<string, ExerciseState>, [ex])
  const status = useMemo(
    () => computeStatus(logs ?? [], swaps ?? [], tests ?? [], settings, today),
    [logs, swaps, tests, settings, today],
  )
  const blockedUntil = useMemo(() => jumpsBlockedUntil(logs ?? []), [logs])
  return {
    ready, today, settings, logs: logs ?? [], swaps: swaps ?? [], tests: tests ?? [], exState, status,
    jumpsBlocked: !!blockedUntil && blockedUntil > today, blockedUntil,
  }
}
export type Data = ReturnType<typeof useData>
