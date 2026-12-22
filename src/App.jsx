import { useCallback, useEffect, useState } from 'react'
import Calendar, { CalendarView, days } from './Calendar.jsx'
import Game from './Game.jsx'
import HowToPlay from './HowToPlay.jsx'
import ThemeToggle from './ThemeToggle.jsx'
import puzzles from './data/puzzles.json'
import { dailyTiles, puzzleNumber } from './lib/game.js'
import { loadHistory, recordDay, streak } from './lib/history.js'
import { hasSeenHelp, markHelpSeen } from './lib/progress.js'

export default function App() {
  const [today, setToday] = useState(() => new Date())
  const [words, setWords] = useState(null)
  const [failed, setFailed] = useState(false)
  const [helpOpen, setHelpOpen] = useState(() => !hasSeenHelp())
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [history, setHistory] = useState(() => loadHistory())
  const day = puzzleNumber(today)
  const run = streak(history, day)
  const onPlayed = useCallback(
    (stamps) => setHistory((current) => recordDay(day, stamps, current)),
    [day],
  )

  // The word list is most of the download, so it loads after the page appears.
  useEffect(() => {
    import('./data/words.json').then((m) => setWords(m.default), () => setFailed(true))
  }, [])

  // A tab left open overnight picks up the new puzzle when the player returns.
  useEffect(() => {
    const refresh = () => document.visibilityState === 'visible' && setToday(new Date())
    document.addEventListener('visibilitychange', refresh)
    return () => document.removeEventListener('visibilitychange', refresh)
  }, [])

  return (
    <>
      <header>
        <h1>
          <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" width="54" height="45" />
          Kanagram
        </h1>
        <ThemeToggle />
        <button onClick={() => setHelpOpen(true)}>How to play</button>
        <p>
          <strong>Puzzle {day + 1}</strong>
          <span>{today.toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}</span>
        </p>
        <button className="calendar" onClick={() => setCalendarOpen(true)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 6h16v14H4zM4 10.5h16M8 3v4M16 3v4" />
          </svg>
          {run > 0 ? <span aria-label={`Calendar, ${days(run)} in a row`}>{days(run)}</span> : 'Calendar'}
        </button>
      </header>
      {helpOpen && (
        <HowToPlay
          onClose={() => {
            markHelpSeen()
            setHelpOpen(false)
          }}
        />
      )}
      {calendarOpen && (
        <Calendar history={history} today={day} now={today} onClose={() => setCalendarOpen(false)} />
      )}
      <main>
        <aside className="side" aria-labelledby="side-calendar">
          <h2 id="side-calendar">Your calendar</h2>
          <CalendarView key={day} history={history} today={day} now={today} />
        </aside>
        {words ? (
          <Game key={day} day={day} tiles={dailyTiles(puzzles, today)} words={words} onPlayed={onPlayed} />
        ) : (
          <p className="loading" role="status">
            {failed ? 'The word list didn’t load. Check your connection and refresh.' : 'Loading words…'}
          </p>
        )}
      </main>
      <footer>
        Words from <a href="https://www.edrdg.org/jmdict/j_jmdict.html">JMdict</a>, property of the{' '}
        <a href="https://www.edrdg.org/">Electronic Dictionary Research and Development Group</a>,
        used under the Group’s <a href="https://www.edrdg.org/edrdg/licence.html">licence</a>.
        <br />
        Visits are counted anonymously with{' '}
        <a href="https://www.goatcounter.com/">GoatCounter</a>, without cookies.
      </footer>
    </>
  )
}
