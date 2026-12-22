import { describe, expect, it } from 'vitest'
import { dateOfPuzzle, puzzleNumber } from './game.js'
import { firstMonth, loadHistory, monthCells, recordDay, streak } from './history.js'

function memory(value = null) {
  return { value, getItem() { return this.value }, setItem(_, v) { this.value = v } }
}

describe('history', () => {
  it('remembers each day played', () => {
    const storage = memory()
    recordDay(0, 1, {}, storage)
    recordDay(1, 3, {}, storage)
    expect(loadHistory(storage)).toEqual({ 0: 1, 1: 3 })
  })
  it('keeps a gold day', () => {
    const storage = memory()
    recordDay(0, 6, {}, storage)
    recordDay(0, 5, {}, storage)
    expect(loadHistory(storage)).toEqual({ 0: 6 })
  })
  it('never lowers a day’s stamps', () => {
    const storage = memory('{"0":4}')
    expect(recordDay(0, 2, {}, storage)).toEqual({ 0: 4 })
  })
  it('counts a day played before the calendar existed', () => {
    const progress = '{"day":0,"found":["ねこ"],"done":false}'
    const storage = { getItem: (key) => (key === 'kanagram:progress' ? progress : null) }
    expect(loadHistory(storage)).toEqual({ 0: 0 })
  })
  it('ignores broken data', () => {
    expect(loadHistory(memory('{oops'))).toEqual({})
    expect(loadHistory(memory('null'))).toEqual({})
    expect(loadHistory(memory('{"0":2,"x":1,"3":"no","4":9}'))).toEqual({ 0: 2 })
  })
  it('keeps counting for the visit when storage is blocked', () => {
    const blocked = { getItem() { throw new Error() }, setItem() { throw new Error() } }
    expect(recordDay(1, 0, { 0: 2 }, blocked)).toEqual({ 0: 2, 1: 0 })
  })
})

describe('streak', () => {
  it('counts days in a row, including days with no stamps', () => {
    expect(streak({ 0: 0, 1: 2 }, 1)).toBe(2)
  })
  it('survives until the end of the next day', () => {
    expect(streak({ 0: 1, 1: 1 }, 2)).toBe(2)
    expect(streak({ 0: 1, 1: 1 }, 3)).toBe(0)
  })
  it('restarts after a gap', () => {
    expect(streak({ 0: 1, 1: 1, 3: 1 }, 3)).toBe(1)
    expect(streak({}, 5)).toBe(0)
  })
})

describe('calendar', () => {
  it('turns puzzle days into dates and back', () => {
    for (const day of [-5, 0, 11, 90, 320, 800]) expect(puzzleNumber(dateOfPuzzle(day))).toBe(day)
  })
  it('lines the first day up with its weekday', () => {
    const cells = monthCells(2026, 11) // 1 December 2026 is a Tuesday
    expect(cells.slice(0, 2)).toEqual([null, null])
    expect(cells[2].date.getDate()).toBe(1)
    expect(cells).toHaveLength(2 + 31)
    expect(cells.find((c) => c?.date.getDate() === 21).day).toBe(0)
  })
  it('goes back to the first month played', () => {
    expect(firstMonth({ 0: 1 }, 45)).toEqual(new Date(2026, 11, 1))
    expect(firstMonth({}, 45)).toEqual(new Date(2027, 1, 1))
  })
})
