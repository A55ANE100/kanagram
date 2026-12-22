import { useState } from 'react'
import { currentTheme, setTheme } from './lib/theme.js'

const MOON = <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" />
const SUN = (
  <>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.7 1.7M17.3 17.3 19 19M19 5l-1.7 1.7M6.7 17.3 5 19" />
  </>
)

export default function ThemeToggle() {
  const [theme, setLocal] = useState(currentTheme)
  const other = theme === 'dark' ? 'light' : 'dark'
  const label = `Switch to ${other} mode`
  return (
    <button
      className="icon"
      aria-label={label}
      title={label}
      onClick={() => {
        setTheme(other)
        setLocal(other)
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">{other === 'dark' ? MOON : SUN}</svg>
    </button>
  )
}
