// Which days were played, and how many stamps each earned: { [puzzle day]: stamps },
// from 0 to 5, or GOLD when every word was found.
// Like progress, this lives only in the player's own browser.
import { dateOfPuzzle, puzzleNumber } from './game.js'
import { KEY as PROGRESS_KEY } from './progress.js'
import { GOLD } from './stamps.js'

const KEY = 'kanagram:history'

const isDay = ([day, stamps]) =>
  /^-?\d+$/.test(day) && Number.isInteger(stamps) && stamps >= 0 && stamps <= GOLD

export function loadHistory(storage = globalThis.localStorage) {
  try {
    const saved = JSON.parse(storage.getItem(KEY)) ?? {}
    const history = Object.fromEntries(Object.entries(saved).filter(isDay))
    // Days played before the calendar existed are only in the saved progress.
    const last = JSON.parse(storage.getItem(PROGRESS_KEY))
    if (Number.isInteger(last?.day) && last.found?.length > 0) history[last.day] ??= 0
    return history
  } catch {
    return {}
  }
}

/** Save one day and return the updated history. Reads first, so other tabs aren't overwritten. */
export function recordDay(day, stamps, history, storage = globalThis.localStorage) {
  const next = { ...history, ...loadHistory(storage) }
  next[day] = Math.max(stamps, next[day] ?? 0)
  try {
    storage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Still shown for this visit.
  }
  return next
}

/** Days played in a row, up to today. Today not being played yet doesn't break it. */
export function streak(history, today) {
  let day = today in history ? today : today - 1
  let count = 0
  while (day in history) {
    count++
    day--
  }
  return count
}

/** The days of a month (0-11) as calendar cells, with nulls to line up the first weekday. */
export function monthCells(year, month) {
  const blanks = Array(new Date(year, month, 1).getDay()).fill(null)
  const length = new Date(year, month + 1, 0).getDate()
  return [
    ...blanks,
    ...Array.from({ length }, (_, i) => {
      const date = new Date(year, month, i + 1)
      return { date, day: puzzleNumber(date) }
    }),
  ]
}

/** The first month worth showing: where the history starts, or this month. */
export function firstMonth(history, today) {
  const first = dateOfPuzzle(Math.min(today, ...Object.keys(history).map(Number)))
  return new Date(first.getFullYear(), first.getMonth(), 1)
}
