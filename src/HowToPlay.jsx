import { useEffect, useRef } from 'react'

const TILES = [...'ねかいこすぬし']
const EXAMPLE = [...'ねこ']
const MORE = [
  ['いぬ', 'dog'],
  ['すし', 'sushi'],
  ['いす', 'chair'],
]

/** A modal with a worked example. The browser handles focus and the Esc key. */
export default function HowToPlay({ onClose }) {
  const dialog = useRef(null)
  useEffect(() => dialog.current.showModal(), [])
  const close = () => dialog.current.close()

  return (
    <dialog
      ref={dialog}
      aria-labelledby="how-title"
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && close()}
    >
      <div className="how">
        <h2 id="how-title">How to play</h2>
        <p>Make as many Japanese words as you can from seven tiles. Short words count.</p>

        <h3>1. Tap tiles to spell a word</h3>
        <div className="rack" role="img" aria-label="Seven example tiles, with ね and こ picked">
          {TILES.map((kana) => (
            <span key={kana} className={`tile ${EXAMPLE.includes(kana) ? 'chosen' : ''}`} lang="ja">
              {kana}
            </span>
          ))}
        </div>

        <h3>2. Check it to see what it means</h3>
        <div className="example">
          {EXAMPLE.map((kana) => (
            <span key={kana} className="tile" lang="ja">{kana}</span>
          ))}
          <p>
            <span lang="ja">猫</span> cat
          </p>
        </div>

        <h3>3. Use the same tiles again</h3>
        <ul>
          {MORE.map(([word, meaning]) => (
            <li key={word}>
              <span lang="ja">{word}</span> {meaning}
            </li>
          ))}
        </ul>

        <p>You get new tiles every day.</p>
        <button className="primary" onClick={close} autoFocus>Start playing</button>
      </div>
    </dialog>
  )
}
