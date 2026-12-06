import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Celebrate } from './components/Celebrate'
import { BADGES } from './data/rewards'
import type { SessionTemplate } from './data/types'
import { setSound } from './lib/feedback'
import { levelFor } from './lib/progress'
import { plannedOn } from './lib/schedule'
import { useData } from './lib/useData'
import { LogSession } from './screens/LogSession'
import { Plan } from './screens/Plan'
import { Player } from './screens/Player'
import { Progress } from './screens/Progress'
import { Rewards } from './screens/Rewards'
import { Settings } from './screens/Settings'
import { TestForm } from './screens/TestForm'
import { Today } from './screens/Today'

type Tab = 'today' | 'plan' | 'progress' | 'rewards' | 'settings'
const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'today', label: 'Today', icon: 'M4 12l8-8 8 8M6 10v10h12V10' },
  { id: 'plan', label: 'Plan', icon: 'M5 5h14v15H5zM5 9h14M9 3v4M15 3v4' },
  { id: 'progress', label: 'Progress', icon: 'M4 19h16M7 15l4-4 3 3 5-6' },
  { id: 'rewards', label: 'Rewards', icon: 'M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8L3.5 9.2l5.9-.9z' },
  { id: 'settings', label: 'Settings', icon: 'M12 9a3 3 0 100 6 3 3 0 000-6zM4 12h2M18 12h2M12 4v2M12 18v2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4' },
]

type Overlay = { kind: 'player' | 'log'; t: SessionTemplate; date: string; catchUp?: boolean } | { kind: 'test' }

export default function App() {
  const data = useData()
  const [tab, setTab] = useState<Tab>(() => (location.hash.slice(1) as Tab) || 'today')
  const [overlay, setOverlay] = useState<Overlay>()
  const [party, setParty] = useState<{ title: string; lines: string[] }>()
  const before = useRef<{ level: number; badges: Set<string> }>(undefined)
  const [banner, setBanner] = useState(false)

  useEffect(() => { setSound(data.settings.sound) }, [data.settings.sound])
  useEffect(() => { history.replaceState(null, '', `#${tab}`); window.scrollTo(0, 0) }, [tab])

  // In-app reminder banner when opened after the reminder time on a training day
  useEffect(() => {
    if (!data.ready) return
    const now = new Date()
    const [h, m] = data.settings.reminderTime.split(':').map(Number)
    const due = now.getHours() * 60 + now.getMinutes() >= h * 60 + m
    const pending = plannedOn(data.today, data.settings).some((p) => !data.logs.some((l) => l.date === data.today && l.sessionId === p.session.id) && !data.swaps.some((s) => s.date === data.today && s.sessionId === p.session.id))
    setBanner(due && pending)
  }, [data.ready, data.today, data.settings, data.logs, data.swaps])

  // Level-up and badge moments
  useEffect(() => {
    if (!data.ready) return
    const level = levelFor(data.status.xp).index
    const badges = new Set(Object.keys(data.status.badges))
    const prev = before.current
    before.current = { level, badges }
    if (!prev) return
    const fresh = [...badges].filter((b) => !prev.badges.has(b))
    if (level > prev.level || fresh.length) {
      const lines = fresh.map((b) => `Badge: ${BADGES.find((x) => x.id === b)?.name}`)
      setParty({ title: level > prev.level ? `Level up: ${levelFor(data.status.xp).name}` : 'New badge', lines })
      try { navigator.vibrate?.([60, 40, 60, 40, 120]) } catch { /* ignore */ }
    }
  }, [data.ready, data.status])

  const start = (t: SessionTemplate, date: string, catchUp?: boolean) =>
    setOverlay({ kind: t.kind === 'ice' || t.kind === 'cardio' ? 'log' : 'player', t, date, catchUp })

  if (!data.ready) return <div className="grid h-full place-items-center text-mute">Loading…</div>

  return (
    <div className="mx-auto min-h-full max-w-xl">
      <main className="safe-top px-5 pb-32">
        {banner && tab === 'today' && (
          <div className="mb-4 flex items-center gap-3 rounded-2xl border border-accent-2/30 bg-accent-2/10 p-3 text-sm text-accent-2" role="status">
            <span className="flex-1">Reminder: today’s session is still waiting.</span>
            <button onClick={() => setBanner(false)} className="h-10 px-2 text-mute" aria-label="Dismiss reminder">Dismiss</button>
          </div>
        )}
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
            {tab === 'today' && <Today data={data} onStart={start} onTest={() => setOverlay({ kind: 'test' })} />}
            {tab === 'plan' && <Plan data={data} />}
            {tab === 'progress' && <Progress data={data} onTest={() => setOverlay({ kind: 'test' })} />}
            {tab === 'rewards' && <Rewards data={data} />}
            {tab === 'settings' && <Settings data={data} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <nav aria-label="Main" className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-white/5 bg-ink/70 backdrop-blur-xl">
        <ul className="mx-auto grid max-w-xl grid-cols-5">
          {TABS.map((t) => {
            const on = tab === t.id
            return (
              <li key={t.id}>
                <button onClick={() => setTab(t.id)} aria-current={on ? 'page' : undefined} className={`flex h-16 w-full flex-col items-center justify-center gap-1 text-[11px] ${on ? 'text-accent' : 'text-mute'}`}>
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={on ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={t.icon} /></svg>
                  {t.label}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      {overlay?.kind === 'player' && (
        <Player template={overlay.t} date={overlay.date} data={data} withCatchUp={!!overlay.catchUp} onClose={() => setOverlay(undefined)} onSaved={() => setOverlay(undefined)} />
      )}
      {overlay?.kind === 'log' && <LogSession template={overlay.t} date={overlay.date} onClose={() => setOverlay(undefined)} onSaved={() => setOverlay(undefined)} />}
      {overlay?.kind === 'test' && <TestForm data={data} onClose={() => setOverlay(undefined)} />}
      {party && <Celebrate title={party.title} lines={party.lines} onClose={() => setParty(undefined)} />}
    </div>
  )
}
