import { useEffect, useState } from 'react'
import Game from './Game.jsx'
import HowToPlay from './HowToPlay.jsx'
import ThemeToggle from './ThemeToggle.jsx'
import puzzles from './data/puzzles.json'
import { dailyTiles, puzzleNumber } from './lib/game.js'
import { hasSeenHelp, markHelpSeen } from './lib/progress.js'

export default function App() {
  const [today, setToday] = useState(() => new Date())
  const [words, setWords] = useState(null)
  const [failed, setFailed] = useState(false)
  const [helpOpen, setHelpOpen] = useState(() => !hasSeenHelp())
  const day = puzzleNumber(today)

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
      </header>
      {helpOpen && (
        <HowToPlay
          onClose={() => {
            markHelpSeen()
            setHelpOpen(false)
          }}
        />
      )}
      <main>
        {words ? (
          <Game key={day} day={day} tiles={dailyTiles(puzzles, today)} words={words} />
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
      </footer>
    </>
  )
}
