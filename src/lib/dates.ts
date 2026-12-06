/** Local-date helpers. Dates are 'yyyy-mm-dd' strings in local time. */
export const pad = (n: number) => String(n).padStart(2, '0')
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const parse = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
/** ?date=yyyy-mm-dd in the URL previews another day (for checking the plan). */
const forced = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('date') : null
export const today = () => (forced && /^\d{4}-\d{2}-\d{2}$/.test(forced) ? forced : iso(new Date()))
export const addDays = (s: string, n: number) => {
  const d = parse(s)
  d.setDate(d.getDate() + n)
  return iso(d)
}
/** 0 = Monday … 6 = Sunday */
export const weekday = (s: string) => (parse(s).getDay() + 6) % 7
export const mondayOf = (s: string) => addDays(s, -weekday(s))
export const daysBetween = (a: string, b: string) => Math.round((parse(b).getTime() - parse(a).getTime()) / 86400000)
export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
export const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export const fmtDay = (s: string) => parse(s).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
export const fmtShort = (s: string) => parse(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
export const fmtClock = (sec: number) => `${Math.floor(sec / 60)}:${pad(Math.max(0, Math.round(sec % 60)))}`
