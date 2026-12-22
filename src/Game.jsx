import { useEffect, useMemo, useState } from 'react'
import Petals from './Petals.jsx'
import ShareCard from './ShareCard.jsx'
import Stamps from './Stamps.jsx'
import { HINT_LIMIT, checkGuess, countByLength, dateOfPuzzle, findWords, nextHint, score } from './lib/game.js'
import { loadProgress, saveProgress } from './lib/progress.js'
import { shareText } from './lib/share.js'
import { GOLD, stampsFor } from './lib/stamps.js'
import { countEvent } from './lib/stats.js'

const SMALL = 'ぁぃぅぇぉっゃゅょゎ'

const PROBLEMS = {
  short: () => 'Words need at least 2 kana.',
  repeat: (word) => `You already found ${word}.`,
  unknown: (word) => `${word} isn’t in the word list.`,
}

function Word({ reading, word, bonus }) {
  return (
    <li>
      <span className="reading" lang="ja">{reading}</span>
      {bonus && <span className="bonus">bonus</span>}
      {word.entries.map((entry, i) => (
        <p key={i}>
          {entry.kanji && <span lang="ja">{entry.kanji}</span>}
          {entry.meaning}
        </p>
      ))}
    </li>
  )
}

function WordList({ title, note, list, words }) {
  return (
    <section>
      <h2>{title}</h2>
      {note && <p className="note">{note}</p>}
      <ul className="words">
        {list.map((w) => (
          <Word key={w} reading={w} word={words[w]} bonus={!words[w].easy} />
        ))}
      </ul>
    </section>
  )
}

export default function Game({ day, tiles, words, onPlayed }) {
  const answers = useMemo(() => findWords(tiles, words), [tiles.join(''), words])
  const [{ found, hints, done }, setProgress] = useState(() => loadProgress(day, answers))
  const [order, setOrder] = useState(() => tiles.map((_, i) => i))
  const [picked, setPicked] = useState([]) // tile indexes, in the order tapped
  const [message, setMessage] = useState({ text: '' })
  const [confirming, setConfirming] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [celebration, setCelebration] = useState(null) // 'perfect' or 'complete', for a few seconds

  useEffect(() => saveProgress(day, { found, hints, done }), [day, found, hints, done])

  const { basic, bonus, goal } = score(found, answers, words)
  const complete = found.length === answers.length
  const perfect = basic === goal
  const stamps = complete ? GOLD : stampsFor(basic, goal).filter((s) => s.earned).length
  const played = found.length > 0
  useEffect(() => {
    if (played) onPlayed(stamps)
  }, [played, stamps, onPlayed])

  useEffect(() => {
    if (!celebration) return
    const timer = setTimeout(() => setCelebration(null), 5000)
    return () => clearTimeout(timer)
  }, [celebration])

  const guess = picked.map((i) => tiles[i]).join('')

  const pick = (i) => !picked.includes(i) && setPicked([...picked, i])

  function submit() {
    if (done || !guess) return
    const result = checkGuess(guess, words, found)
    if (result !== 'ok') {
      setMessage({ text: PROBLEMS[result](guess), bad: true })
      return
    }
    const next = [guess, ...found]
    const finished = next.length === answers.length
    setProgress({ found: next, hints, done: finished })
    if (next.length === 1) countEvent('played')
    if (finished) countEvent('finished')
    setPicked([])
    setMessage({ text: `${guess}: ${words[guess].entries[0].meaning}`, good: true })

    const lastBasic = words[guess].easy && basic + 1 === goal
    if (lastBasic || finished) {
      setCelebration(finished ? 'complete' : 'perfect')
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
      scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' })
    }
  }

  function shuffle() {
    const next = [...order]
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[next[i], next[j]] = [next[j], next[i]]
    }
    setOrder(next)
  }

  // Keyboard: 1-7 pick a tile, Backspace undoes, Enter checks.
  useEffect(() => {
    if (done) return
    function onKey(event) {
      if (document.querySelector('dialog[open]')) return
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const button = event.target.closest?.('button, a')
      if (event.key === 'Enter') {
        if (button && button.getAttribute('aria-disabled') !== 'true') return
        event.preventDefault()
        submit()
      } else if (event.key === 'Backspace') {
        setPicked((p) => p.slice(0, -1))
      } else if (/^[1-7]$/.test(event.key)) {
        pick(order[event.key - 1])
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  const openHints = hints.filter((w) => !found.includes(w))
  const hint = hints.length < HINT_LIMIT ? nextHint(answers, words, found, hints) : undefined
  const missed = answers.filter((w) => !found.includes(w))
  const missedBasic = missed.filter((w) => words[w].easy)
  const missedBonus = missed.filter((w) => !words[w].easy)
  const shareButton = (
    <button className="primary" onClick={() => setSharing(true)}>Share result</button>
  )
  const result = { basic, bonus, goal, complete }
  const site = location.host + location.pathname.replace(/\/$/, '')

  return (
    <>
      {celebration && <Petals key={celebration} count={celebration === 'complete' ? 90 : 40} />}
      {sharing && (
        <ShareCard
          result={{
            ...result,
            number: day + 1,
            date: dateOfPuzzle(day).toLocaleDateString(undefined, { day: 'numeric', month: 'long' }),
            tiles,
            address: site,
          }}
          text={shareText(day + 1, result, location.origin + location.pathname)}
          alt={`Kanagram puzzle ${day + 1}: ${basic} of ${goal} words${bonus ? ` and ${bonus} bonus` : ''}`}
          onShared={() => countEvent('shared')}
          onClose={() => setSharing(false)}
        />
      )}
      <div className="board">
        <Stamps basic={basic} goal={goal} done={done} celebrating={celebration !== null} />
        <ul className="lengths" aria-label="Words found, by length">
          {countByLength(found, answers, words).map(({ length, count, total }) => (
            <li key={length} className={count === total ? 'complete' : ''}>
              {length} kana <strong>{count}/{total}</strong>
            </li>
          ))}
          {bonus > 0 && (
            <li>
              bonus <strong>{bonus}</strong>
            </li>
          )}
        </ul>

        {done ? (
          <div className="result">
            {complete && (
              <p className={`gold-stamp ${celebration ? 'new' : ''}`}>
                <span className="stamp" lang="ja">満点</span>
                <small>full marks</small>
              </p>
            )}
            <h2>{complete ? 'You found every word!' : 'That’s it for today'}</h2>
            <p>A new puzzle arrives at midnight.</p>
            {shareButton}
          </div>
        ) : (
          <>
            {perfect && (
              <div className="result">
                <h2>You found every basic word!</h2>
                <p>
                  {missed.length === 1
                    ? 'There’s 1 bonus word left. Find it for a gold stamp.'
                    : `There are ${missed.length} bonus words left. Find them all for a gold stamp.`}
                </p>
                {shareButton}
              </div>
            )}
            <div className="answer" role="group" aria-label="Your word" lang="ja">
              {picked.length === 0 && (
                <p lang="en">
                  <strong>Make a word with 2 or more tiles</strong>
                  You don’t need to use them all.
                </p>
              )}
              {picked.map((i) => (
                <button
                  key={i}
                  className="tile"
                  aria-label={`Remove ${tiles[i]}`}
                  onClick={() => setPicked(picked.filter((p) => p !== i))}
                >
                  {tiles[i]}
                </button>
              ))}
            </div>
            <p className={`message ${message.bad ? 'bad' : ''} ${message.good ? 'good' : ''}`} role="status">
              {message.text}
            </p>
            <div className="rack" role="group" aria-label="Tiles" lang="ja">
              {order.map((i) => (
                <button
                  key={i}
                  className="tile"
                  aria-disabled={picked.includes(i)}
                  aria-label={SMALL.includes(tiles[i]) ? `small ${tiles[i]}` : tiles[i]}
                  onClick={() => pick(i)}
                >
                  {tiles[i]}
                  {SMALL.includes(tiles[i]) && <small lang="en">small</small>}
                </button>
              ))}
            </div>
            <div className="controls">
              <button onClick={shuffle}>Shuffle</button>
              <button onClick={() => setPicked([])} disabled={!guess}>Clear</button>
              <button className="primary" onClick={submit} disabled={!guess}>Check word</button>
            </div>
            <ul className="hints" role="status">
              {openHints.map((w) => (
                <li key={w}>
                  <strong>{words[w].entries[0].meaning}</strong> <span>{w.length} kana</span>
                </li>
              ))}
            </ul>
            {hint && (
              <button
                className="quiet hint"
                onClick={(event) => {
                  // After a click or tap, let go of the button so Enter checks the word.
                  if (event.detail > 0) event.currentTarget.blur()
                  setProgress({ found, hints: [...hints, hint], done })
                }}
              >
                Get a hint ({HINT_LIMIT - hints.length} left)
              </button>
            )}
            <div className="finish">
              {confirming ? (
                <>
                  <p>This ends today’s puzzle and shows every word you missed.</p>
                  <button onClick={() => setConfirming(false)}>Keep playing</button>
                  <button
                    className="primary"
                    onClick={() => {
                      setPicked([])
                      setProgress({ found, hints, done: true })
                      countEvent('finished')
                      scrollTo({ top: 0 })
                    }}
                  >
                    Show answers
                  </button>
                </>
              ) : (
                <button className="stop" onClick={() => setConfirming(true)}>
                  Finish and see the answers
                </button>
              )}
            </div>
          </>
        )}

        {done && missedBasic.length > 0 && (
          <WordList title={`Words you missed (${missedBasic.length})`} list={missedBasic} words={words} />
        )}
        {done && missedBonus.length > 0 && (
          <WordList
            title={`Bonus words (${missedBonus.length})`}
            note={`Rarer words you didn’t find. They’re extra, so they don’t count towards the ${goal}.`}
            list={missedBonus}
            words={words}
          />
        )}
      </div>

      <div className="lists">
        {found.length === 0 && (
          <section className="empty">
            <h2>Your words</h2>
            <p>{done ? 'You didn’t find any this time.' : 'Words you find show up here with their meanings.'}</p>
          </section>
        )}
        {found.length > 0 && (
          <WordList title={bonus > 0 ? `Found (${basic} + ${bonus} bonus)` : `Found (${found.length})`} list={found} words={words} />
        )}
      </div>
    </>
  )
}
