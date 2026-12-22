import { describe, expect, it } from 'vitest'
import puzzles from '../data/puzzles.json'
import words from '../data/words.json'
import {
  TILE_COUNT,
  canMake,
  checkGuess,
  countByLength,
  dailyTiles,
  findWords,
  nextHint,
  puzzleNumber,
  score,
} from './game.js'
import { loadProgress, saveProgress } from './progress.js'
import { shareText } from './share.js'
import { stampsFor } from './stamps.js'

describe('canMake', () => {
  it('uses each tile at most once', () => {
    expect(canMake('ねこ', ['こ', 'ね', 'い'])).toBe(true)
    expect(canMake('ここ', ['こ', 'ね', 'い'])).toBe(false)
    expect(canMake('ここ', ['こ', 'こ'])).toBe(true)
  })
  it('treats small and voiced kana as different tiles', () => {
    expect(canMake('きって', ['き', 'つ', 'て'])).toBe(false)
    expect(canMake('かぎ', ['か', 'き'])).toBe(false)
  })
})

describe('daily puzzle', () => {
  it('changes at local midnight, not during the day', () => {
    expect(puzzleNumber(new Date(2026, 11, 21, 0, 0))).toBe(0)
    expect(puzzleNumber(new Date(2026, 11, 21, 23, 59))).toBe(0)
    expect(puzzleNumber(new Date(2026, 11, 22, 0, 0))).toBe(1)
  })
  it('works before the first day and after the last', () => {
    expect(dailyTiles(puzzles, new Date(2026, 11, 20)).join('')).toBe(puzzles.at(-1))
    expect(dailyTiles(puzzles, new Date(2027, 11, 21)).join('')).toBe(puzzles[0])
  })
})

describe('word list', () => {
  it('has everyday words with meanings', () => {
    for (const w of ['ねこ', 'たべる', 'がっこう', 'さくら']) expect(words[w].easy).toBe(true)
    expect(words['はし'].entries.map((e) => e.kanji)).toEqual(expect.arrayContaining(['橋', '箸']))
  })
  it('is hiragana only, 2-7 kana, and every entry has a meaning', () => {
    for (const [reading, { entries }] of Object.entries(words)) {
      expect(reading).toMatch(/^[ぁ-ゖー]{2,7}$/)
      expect(entries.length).toBeGreaterThan(0)
      expect(entries.every((e) => e.meaning)).toBe(true)
    }
  })
})

it('every puzzle has 7 tiles and at least 10 easy words', () => {
  expect(new Set(puzzles).size).toBe(365)
  for (const tiles of puzzles) {
    expect([...tiles]).toHaveLength(TILE_COUNT)
    expect(findWords(tiles, words).filter((w) => words[w].easy).length).toBeGreaterThanOrEqual(10)
  }
}, 30_000)

describe('playing', () => {
  it('judges guesses', () => {
    expect(checkGuess('ね', words, [])).toBe('short')
    expect(checkGuess('ねこ', words, ['ねこ'])).toBe('repeat')
    expect(checkGuess('ぬぬぬ', words, [])).toBe('unknown')
    expect(checkGuess('ねこ', words, [])).toBe('ok')
  })
  it('counts basic words towards the goal and the rest as bonus', () => {
    const list = { あい: { easy: true }, いえ: { easy: true }, うえ: { easy: false } }
    expect(score(['あい', 'うえ'], Object.keys(list), list)).toEqual({ basic: 1, bonus: 1, goal: 2 })
  })
  it('counts basic words by length, shortest first', () => {
    const list = { あいう: { easy: true }, あい: { easy: true }, いう: { easy: true }, うい: { easy: false } }
    expect(countByLength(['いう', 'うい'], Object.keys(list), list)).toEqual([
      { length: 2, count: 1, total: 2 },
      { length: 3, count: 0, total: 1 },
    ])
  })
  it('shares a result without giving away answers', () => {
    const text = shareText(3, { basic: 5, bonus: 2, goal: 20 }, 'https://example.com/')
    expect(text).toBe('Kanagram #3\n💮💮⬜⬜⬜\n5/20 words + 2 bonus\nhttps://example.com/')
  })
  it('adds a trophy when every word was found', () => {
    const text = shareText(3, { basic: 20, bonus: 4, goal: 20, complete: true }, '')
    expect(text).toContain('💮💮💮💮💮🏆')
  })
  it('gives the last stamp only for finding every basic word', () => {
    expect(stampsFor(29, 30).map((s) => s.earned)).toEqual([true, true, true, true, false])
    expect(stampsFor(30, 30).every((s) => s.earned)).toBe(true)
    expect(stampsFor(0, 30).some((s) => s.earned)).toBe(false)
  })
  it('always has five separate goals, even on the smallest puzzle', () => {
    for (let goal = 10; goal <= 60; goal++) {
      expect(new Set(stampsFor(0, goal).map((s) => s.needs)).size).toBe(5)
    }
  })
})

describe('saved progress', () => {
  const store = (value) => ({ getItem: () => value, setItem() {} })
  const answers = ['ねこ', 'いぬ']
  const empty = { found: [], hints: [], done: false }

  it('round-trips', () => {
    let saved
    const storage = { getItem: () => saved, setItem: (_, v) => (saved = v) }
    saveProgress(4, { found: ['ねこ'], hints: ['いぬ'], done: true }, storage)
    expect(loadProgress(4, answers, storage)).toEqual({ found: ['ねこ'], hints: ['いぬ'], done: true })
    expect(loadProgress(5, answers, storage)).toEqual(empty)
  })
  it('ignores broken data and words that are not answers', () => {
    expect(loadProgress(4, answers, store('{oops'))).toEqual(empty)
    expect(loadProgress(4, answers, store('null'))).toEqual(empty)
    expect(loadProgress(4, answers, store('{"day":4,"found":["ねこ","ねこ","xx"]}'))).toEqual({
      found: ['ねこ'],
      hints: [],
      done: false,
    })
  })
  it('survives blocked storage', () => {
    const blocked = { getItem() { throw new Error() }, setItem() { throw new Error() } }
    expect(loadProgress(4, answers, blocked)).toEqual(empty)
    expect(() => saveProgress(4, empty, blocked)).not.toThrow()
  })
})

describe('hints', () => {
  const list = { あう: { easy: true }, しごと: { easy: true }, とう: { easy: false } }
  const answers = ['しごと', 'あう', 'とう']
  it('starts with the shortest basic word', () => {
    expect(nextHint(answers, list, [], [])).toBe('あう')
  })
  it('skips words already found or hinted, then moves on to bonus words', () => {
    expect(nextHint(answers, list, ['あう'], [])).toBe('しごと')
    expect(nextHint(answers, list, ['あう'], ['しごと'])).toBe('とう')
    expect(nextHint(answers, list, answers, [])).toBeUndefined()
  })
})
