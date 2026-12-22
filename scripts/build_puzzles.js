// Pick a year of daily tile sets and write them to src/data/puzzles.json.
// Seeded, so the same word list always gives the same puzzles.
import { readFileSync, writeFileSync } from 'node:fs'
import { findWords } from '../src/lib/game.js'

const COUNT = 365
const MIN_EASY = 10 // basic-vocabulary words each puzzle must contain
const MAX_WORDS = 60
const SEED = 20270101

// Fine as answers, but not something to build a beginner's puzzle around.
const GRIM = /kill|murder|suicid|rape|corpse|death|dead|sex|genital|slaughter|tortur|drug/i

const data = (name) => new URL(`../src/data/${name}`, import.meta.url)
const words = JSON.parse(readFileSync(data('words.json'), 'utf8'))

// mulberry32
let state = SEED
function random() {
  state = (state + 0x6d2b79f5) | 0
  let t = Math.imul(state ^ (state >>> 15), 1 | state)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const pick = (list) => list[Math.floor(random() * list.length)]
function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

const seeds = Object.keys(words).filter(
  (w) => words[w].easy && !words[w].entries.some((e) => GRIM.test(e.meaning)),
)
const four = seeds.filter((w) => w.length === 4)
const three = seeds.filter((w) => w.length === 3)

const puzzles = []
const seen = new Set()
const stats = []
let tries = 0
while (puzzles.length < COUNT) {
  if (++tries > 200_000) throw new Error(`Only found ${puzzles.length} puzzles; loosen the limits`)
  // A 4-kana word plus a 3-kana word: 7 tiles, both guaranteed to be findable.
  const tiles = [...pick(four), ...pick(three)]
  const key = [...tiles].sort().join('')
  if (new Set(tiles).size < 7 || seen.has(key)) continue
  const found = findWords(tiles, words)
  const easy = found.filter((w) => words[w].easy).length
  if (easy < MIN_EASY || found.length > MAX_WORDS) continue
  seen.add(key)
  puzzles.push(shuffle(tiles).join(''))
  stats.push([found.length, easy])
}

writeFileSync(data('puzzles.json'), JSON.stringify(puzzles, null, 1) + '\n')
const range = (i) => {
  const s = stats.map((x) => x[i]).sort((a, b) => a - b)
  return `${s[0]}-${s.at(-1)}, median ${s[s.length >> 1]}`
}
console.log(`${COUNT} puzzles from ${tries} tries`)
console.log(`words per puzzle: ${range(0)}; easy words: ${range(1)}`)
