import { useState } from 'react'
import { stampsFor } from './lib/stamps.js'

export default function Stamps({ basic, goal, done, celebrating }) {
  const stamps = stampsFor(basic, goal)
  const earned = stamps.filter((s) => s.earned).length
  // Stamps from an earlier visit are already on the card; only new ones land.
  const [before] = useState(earned)
  const next = stamps[earned]
  const left = next && next.needs - basic

  return (
    <div className="progress">
      {done ? (
        <p className="next">
          <strong>{basic}</strong> of {goal} basic words
        </p>
      ) : (
        <p className="next" role="status">
          {next ? (
            <>
              <strong>{left} more</strong> {left === 1 ? 'word' : 'words'} to{' '}
              {earned === 0 ? 'your first stamp' : earned === 4 ? 'the last stamp' : 'your next stamp'}
            </>
          ) : (
            <strong>Every stamp earned!</strong>
          )}
        </p>
      )}
      <ol className={`stamps ${celebrating ? 'bouncing' : ''}`}>
        {stamps.map((stamp, i) => (
          <li key={stamp.kana} className={stamp.earned ? `earned ${i >= before ? 'new' : ''}` : ''}>
            <span className="stamp" lang={stamp.earned ? 'ja' : undefined}>
              {stamp.earned ? stamp.kana.replace(/^(..)(..)$/, '$1\n$2') : stamp.needs}
            </span>
            <small>{stamp.earned ? stamp.meaning : 'words'}</small>
          </li>
        ))}
      </ol>
    </div>
  )
}
