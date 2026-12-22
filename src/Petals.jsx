import { useState } from 'react'

const between = (min, max) => min + Math.random() * (max - min)

/** Cherry blossom petals falling once down the screen. Never blocks taps. */
export default function Petals({ count }) {
  const [petals] = useState(() =>
    Array.from({ length: count }, () => ({
      left: `${between(0, 100)}%`,
      width: `${between(0.6, 1.2)}rem`,
      animationDelay: `${between(0, 1.2)}s`,
      animationDuration: `${between(2, 3.2)}s`,
      '--drift': `${between(-6, 6)}rem`,
      '--turn': `${between(-540, 540)}deg`,
    })),
  )
  return (
    <div className="petals" aria-hidden="true">
      {petals.map((style, i) => <i key={i} style={style} />)}
    </div>
  )
}
