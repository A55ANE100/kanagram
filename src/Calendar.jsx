import { useState } from 'react'
import Modal from './Modal.jsx'
import { GOLD } from './lib/stamps.js'
import { firstMonth, monthCells, streak } from './lib/history.js'

const addMonths = (date, n) => new Date(date.getFullYear(), date.getMonth() + n, 1)
// 4 January 2026 was a Sunday.
const WEEKDAYS = Array.from({ length: 7 }, (_, i) =>
  new Date(2026, 0, 4 + i).toLocaleDateString(undefined, { weekday: 'short' }),
)

export function days(n) {
  return `${n} ${n === 1 ? 'day' : 'days'}`
}

function describe(cell, today, stamps) {
  const date = cell.date.toLocaleDateString(undefined, { day: 'numeric', month: 'long' })
  const parts = [date]
  if (cell.day === today) parts.push('today')
  if (stamps === GOLD) parts.push('played, found every word')
  else if (stamps !== undefined) parts.push(`played, ${stamps} of 5 stamps`)
  return parts.join(', ')
}

/** The month view, used in the pop-up and beside the puzzle on wide screens. */
export function CalendarView({ history, today, now }) {
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const [month, setMonth] = useState(thisMonth)
  const run = streak(history, today)

  return (
    <>
      <p className="stats">
        <span><strong>{run}</strong> {run === 1 ? 'day' : 'days'} in a row</span>
        <span><strong>{Object.keys(history).length}</strong> played in all</span>
      </p>
      <div className="month">
        <button
          className="icon"
          aria-label="Previous month"
          disabled={month <= firstMonth(history, today)}
          onClick={() => setMonth(addMonths(month, -1))}
        >
          ‹
        </button>
        <h3 aria-live="polite">
          {month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
        </h3>
        <button
          className="icon"
          aria-label="Next month"
          disabled={month >= thisMonth}
          onClick={() => setMonth(addMonths(month, 1))}
        >
          ›
        </button>
      </div>
      <div className="weekdays" aria-hidden="true">
        {WEEKDAYS.map((name) => <span key={name}>{name}</span>)}
      </div>
      <ol className="days">
        {monthCells(month.getFullYear(), month.getMonth()).map((cell, i) => {
          if (!cell) return <li key={i} aria-hidden="true" />
          const stamps = history[cell.day]
          const best = stamps === GOLD ? 'gold' : stamps === 5 ? 'perfect' : ''
          const state = stamps === undefined ? '' : `played ${best}`
          return (
            <li key={i}>
              <span
                className={`${state} ${cell.day === today ? 'today' : ''}`}
                role="img"
                aria-label={describe(cell, today, stamps)}
              >
                {cell.date.getDate()}
              </span>
            </li>
          )
        })}
      </ol>
      <ul className="key">
        <li><span className="played" aria-hidden="true" /> Played</li>
        <li><span className="played perfect" aria-hidden="true" /> 5 stamps</li>
        <li><span className="played gold" aria-hidden="true" /> Every word</li>
      </ul>
      <p className="note">Find at least one word to mark the day. Saved only in this browser.</p>
    </>
  )
}

export default function Calendar({ onClose, ...view }) {
  return (
    <Modal title="Your calendar" closeLabel="Back to the puzzle" onClose={onClose}>
      <CalendarView {...view} />
    </Modal>
  )
}
