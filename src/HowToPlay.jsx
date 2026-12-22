import Modal from './Modal.jsx'

const TILES = [...'ねかいこすぬし']
const EXAMPLE = [...'ねこ']
const MORE = [
  ['いぬ', 'dog'],
  ['すし', 'sushi'],
  ['いす', 'chair'],
]

export default function HowToPlay({ onClose }) {
  return (
    <Modal title="How to play" closeLabel="Start playing" onClose={onClose}>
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

      <p>Stuck? You can get three hints a day. New tiles arrive every day.</p>
    </Modal>
  )
}
