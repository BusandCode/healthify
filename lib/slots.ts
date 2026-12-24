/** Every visit is in Lagos, which stays one hour ahead of UTC all year. */
const LAGOS = 60 * 60 * 1000
const DAY = 24 * 60 * 60 * 1000
const hours = [8, 9, 10, 11, 12, 13, 14, 15]

export const DAYS_AHEAD = 14

export type Day = { key: string; weekday: string; date: string; slots: { iso: string; label: string }[] }

const show = (date: Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Lagos', ...options }).format(date)

export const dayLabel = (date: Date) => show(date, { weekday: 'long', day: 'numeric', month: 'long' })
export const timeLabel = (date: Date) => show(date, { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s/g, '\u00a0')

const dayNumber = (date: Date) => Math.floor((date.getTime() + LAGOS) / DAY)

export const howSoon = (date: Date, now = new Date()) => {
  const days = dayNumber(date) - dayNumber(now)
  return days <= 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`
}

/** Hourly times from tomorrow, Sundays left out. */
export const openDays = (now = new Date()): Day[] => {
  const midnight = Math.floor((now.getTime() + LAGOS) / DAY) * DAY - LAGOS
  return Array.from({ length: DAYS_AHEAD }, (_, index) => midnight + (index + 1) * DAY)
    .filter((start) => new Date(start + LAGOS).getUTCDay() !== 0)
    .map((start) => {
      const noon = new Date(start + DAY / 2)
      return {
        key: new Date(start + LAGOS).toISOString().slice(0, 10),
        weekday: show(noon, { weekday: 'short' }),
        date: show(noon, { day: 'numeric', month: 'short' }),
        slots: hours.map((hour) => {
          const at = new Date(start + hour * 60 * 60 * 1000)
          return { iso: at.toISOString(), label: timeLabel(at) }
        }),
      }
    })
}

/** Accepts only a time the page could have offered. */
export const readSlot = (value: unknown) =>
  typeof value === 'string' && openDays().some((day) => day.slots.some((slot) => slot.iso === value)) ? new Date(value) : null
