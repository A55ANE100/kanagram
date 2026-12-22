// Progress lives only in the player's own browser.
export const KEY = 'kanagram:progress'

export function loadProgress(day, answers, storage = globalThis.localStorage) {
  try {
    const saved = JSON.parse(storage.getItem(KEY))
    if (saved?.day === day && Array.isArray(saved.found)) {
      const found = [...new Set(saved.found)].filter((w) => answers.includes(w))
      return { found, done: saved.done === true }
    }
  } catch {
    // Storage blocked or data broken: start the day fresh.
  }
  return { found: [], done: false }
}

export function saveProgress(day, { found, done }, storage = globalThis.localStorage) {
  try {
    storage.setItem(KEY, JSON.stringify({ day, found, done }))
  } catch {
    // The game still works, it just won't be remembered.
  }
}

const HELP_KEY = 'kanagram:seen-help'

export function hasSeenHelp(storage = globalThis.localStorage) {
  try {
    return storage.getItem(HELP_KEY) === 'yes'
  } catch {
    return false
  }
}

export function markHelpSeen(storage = globalThis.localStorage) {
  try {
    storage.setItem(HELP_KEY, 'yes')
  } catch {
    // The pop-up will simply show again next time.
  }
}
