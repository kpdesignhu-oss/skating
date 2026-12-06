import { useRef, useState } from 'react'
import { Button, Card, ScreenTitle } from '../components/ui'
import { db, exportAll, importAll, resetAll, saveSettings } from '../lib/db'
import { today } from '../lib/dates'
import type { Data } from '../lib/useData'

function Toggle({ on, onChange, label, hint }: { on: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <button role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex min-h-14 w-full items-center gap-4 text-left">
      <span className="flex-1"><span className="block font-medium">{label}</span>{hint && <span className="block text-sm text-mute">{hint}</span>}</span>
      <span className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${on ? 'bg-accent' : 'bg-panel-2 border border-line'}`}>
        <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${on ? 'left-7' : 'left-1'}`} />
      </span>
    </button>
  )
}

const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)

export function Settings({ data }: { data: Data }) {
  const { settings } = data
  const [msg, setMsg] = useState<string>()
  const [confirmReset, setConfirmReset] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  const notifyState = typeof Notification === 'undefined' ? 'unsupported' : Notification.permission

  const doExport = async () => {
    const json = JSON.stringify(await exportAll(), null, 2)
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `glide-training-${today()}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
    setMsg('Export saved. Keep it somewhere safe, such as Files or Drive.')
  }
  const doImport = async (f?: File) => {
    if (!f) return
    try { await importAll(JSON.parse(await f.text())); setMsg('Import complete. Your data has been restored.') } catch (e) { setMsg(e instanceof Error ? e.message : 'That file could not be read.') }
  }
  const askNotify = async () => {
    if (typeof Notification === 'undefined') return setMsg('Notifications are not available here. Add the app to your Home Screen first.')
    const p = await Notification.requestPermission()
    await saveSettings({ reminders: p === 'granted' })
    setMsg(p === 'granted' ? 'Reminders on.' : 'Notifications were not allowed. The app will show a banner when you open it instead.')
  }

  return (
    <div className="space-y-4">
      <ScreenTitle title="Settings" />
      <Card className="!py-2 divide-y divide-line">
        <Toggle on={settings.kneeCaution} onChange={(v) => void saveSettings({ kneeCaution: v })} label="Knee caution" hint="Uses the knee-friendly version of every exercise. Keep it on until the knee has been quiet for weeks." />
        <Toggle on={settings.sound} onChange={(v) => void saveSettings({ sound: v })} label="Timer sounds" hint="Beeps for countdowns and the end of a timer." />
      </Card>

      <Card>
        <p className="font-medium">Rest between sets</p>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {[30, 45, 60, 90].map((s) => (
            <button key={s} aria-pressed={settings.restSeconds === s} onClick={() => void saveSettings({ restSeconds: s })}
              className={`num h-12 rounded-xl border text-lg ${settings.restSeconds === s ? 'border-accent bg-accent text-ink font-semibold' : 'border-line bg-panel-2'}`}>{s} s</button>
          ))}
        </div>
      </Card>

      <Card>
        <p className="font-medium">Session reminders</p>
        <div className="mt-3 flex items-center gap-3">
          <label htmlFor="rt" className="text-sm text-mute">Time</label>
          <input id="rt" type="time" value={settings.reminderTime} onChange={(e) => void saveSettings({ reminderTime: e.target.value })}
            className="num h-12 flex-1 rounded-xl border border-line bg-panel-2 px-3 text-xl outline-none focus:border-accent-2" />
        </div>
        <Button className="mt-3 w-full" onClick={askNotify}>{notifyState === 'granted' ? 'Reminders allowed ✓' : 'Allow notifications'}</Button>
        <p className="mt-3 text-sm text-mute">
          {isIOS
            ? 'On iPhone, web apps can only notify while they are open or recently used, and only after you add the app to your Home Screen (iOS 16.4 or later). For a reliable nudge, also set a repeating alarm in the Clock app. '
            : 'Phones do not let web apps schedule notifications reliably when closed. '}
          If you open the app after your reminder time on a training day, a banner reminds you.
        </p>
      </Card>

      <Card>
        <p className="font-medium">Your data</p>
        <p className="mt-1 text-sm text-mute">Everything is stored on this phone only. Export now and then as a backup.</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button onClick={doExport}>Export JSON</Button>
          <Button onClick={() => file.current?.click()}>Import JSON</Button>
        </div>
        <input ref={file} type="file" accept="application/json,.json" className="hidden" onChange={(e) => void doImport(e.target.files?.[0])} />
        <Button variant="ghost" className="mt-2 w-full" onClick={async () => { await db.exState.clear(); setMsg('Exercise adjustments reset to the plan defaults.') }}>Reset easier versions and adjustments</Button>
        {!confirmReset ? (
          <Button variant="danger" className="mt-2 w-full" onClick={() => setConfirmReset(true)}>Reset all data</Button>
        ) : (
          <div className="mt-2 rounded-2xl border border-bad/30 p-3">
            <p className="text-sm text-bad">This deletes every session, test and badge on this phone. Export first if unsure.</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Button onClick={() => setConfirmReset(false)}>Keep my data</Button>
              <Button variant="danger" onClick={async () => { await resetAll(); location.reload() }}>Delete all</Button>
            </div>
          </div>
        )}
      </Card>
      {msg && <p role="status" className="rounded-2xl bg-panel-2 p-3 text-sm text-soft">{msg}</p>}
      <p className="pb-2 text-center text-xs text-mute">Glide Lines Training · works offline · no account, no tracking</p>
    </div>
  )
}
