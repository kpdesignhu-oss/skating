/** Beeps via Web Audio (no files) and haptics where supported. */
let ctx: AudioContext | null = null
let enabled = true
export const setSound = (on: boolean) => { enabled = on }

function ac() {
  if (!ctx) {
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!C) return null
    ctx = new C()
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

/** Call from a tap so iOS allows audio later. */
export function unlockAudio() { try { ac() } catch { /* ignore */ } }

export function beep(freq = 880, ms = 120, gain = 0.18) {
  if (!enabled) return
  try {
    const a = ac()
    if (!a) return
    const o = a.createOscillator()
    const g = a.createGain()
    o.type = 'sine'
    o.frequency.value = freq
    g.gain.setValueAtTime(0, a.currentTime)
    g.gain.linearRampToValueAtTime(gain, a.currentTime + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + ms / 1000)
    o.connect(g).connect(a.destination)
    o.start()
    o.stop(a.currentTime + ms / 1000 + 0.02)
  } catch { /* ignore */ }
}

export const tick = () => beep(660, 90)
export const finish = () => { beep(880, 140); setTimeout(() => beep(1175, 260), 160) }

export function buzz(pattern: number | number[] = 15) {
  try { navigator.vibrate?.(pattern) } catch { /* ignore */ }
}
