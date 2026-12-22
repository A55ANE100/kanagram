export const TILE_COUNT = 7

// Day 0 of the puzzle calendar. Everyone sees the same puzzle on the same local date.
const EPOCH = Date.UTC(2026, 11, 21)

/** True if `word` can be made from `tiles`, using each tile at most once. */
export function canMake(word, tiles) {
  const left = [...tiles]
  return [...word].every((kana) => {
    const i = left.indexOf(kana)
    if (i === -1) return false
    left.splice(i, 1)
    return true
  })
}

/** Every reading in `words` that can be made from `tiles`, longest first. */
export function findWords(tiles, words) {
  return Object.keys(words)
    .filter((word) => canMake(word, tiles))
    .sort((a, b) => b.length - a.length || (a < b ? -1 : 1))
}

export function puzzleNumber(date = new Date()) {
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  return Math.round((day - EPOCH) / 86_400_000)
}

/** The local date of a puzzle: the reverse of puzzleNumber. */
export function dateOfPuzzle(day) {
  const utc = new Date(EPOCH + day * 86_400_000)
  return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate())
}

/** The tiles for a date, as an array of kana. Loops when the list runs out. */
export function dailyTiles(puzzles, date = new Date()) {
  const n = puzzleNumber(date) % puzzles.length
  return [...puzzles[(n + puzzles.length) % puzzles.length]]
}

/** Judge a guess: 'short', 'repeat', 'unknown' or 'ok'. */
export function checkGuess(guess, words, found) {
  if (guess.length < 2) return 'short'
  if (found.includes(guess)) return 'repeat'
  return Object.hasOwn(words, guess) ? 'ok' : 'unknown'
}

/** Progress on the day's basic words for each word length, shortest first. */
export function countByLength(found, answers, words) {
  const groups = new Map()
  for (const word of answers) {
    if (!words[word].easy) continue
    const group = groups.get(word.length) ?? { length: word.length, count: 0, total: 0 }
    group.total++
    if (found.includes(word)) group.count++
    groups.set(word.length, group)
  }
  return [...groups.values()].sort((a, b) => a.length - b.length)
}

/** Basic words are the day's goal; any other valid word is a bonus. */
export function score(found, answers, words) {
  const basic = found.filter((w) => words[w].easy).length
  return {
    basic,
    bonus: found.length - basic,
    goal: answers.filter((w) => words[w].easy).length,
  }
}

export const HINT_LIMIT = 3

/** The word to hint at next: basic before bonus, then the shortest. Undefined if none is left. */
export function nextHint(answers, words, found, hints) {
  const left = answers.filter((w) => !found.includes(w) && !hints.includes(w))
  const basic = left.filter((w) => words[w].easy)
  return (basic.length > 0 ? basic : left).sort((a, b) => a.length - b.length)[0]
}
