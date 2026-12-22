import { describe, expect, it } from 'vitest'
import { countUrl, shouldCount } from './stats.js'

describe('player counts', () => {
  const site = 'playkanagram.pages.dev'
  it('only counts on the official site', () => {
    expect(shouldCount({}, site)).toBe(true)
    expect(shouldCount({}, 'localhost')).toBe(false)
    expect(shouldCount({}, 'preview.playkanagram.pages.dev')).toBe(false)
  })
  it('respects privacy settings and skips bots', () => {
    expect(shouldCount({ globalPrivacyControl: true }, site)).toBe(false)
    expect(shouldCount({ doNotTrack: '1' }, site)).toBe(false)
    expect(shouldCount({ webdriver: true }, site)).toBe(false)
  })
  it('sends only the event and its title, or the page and where the visitor came from', () => {
    const keys = (url) => [...new URL(url).searchParams.keys()].sort()
    expect(keys(countUrl('played', { event: true }))).toEqual(['e', 'p', 'rnd', 't'])
    expect(keys(countUrl('/', { event: false, referrer: 'https://x.test/' }))).toEqual(['p', 'r', 'rnd', 't'])
  })
  it('gives everything it counts a title', () => {
    for (const path of ['/', 'played', 'finished', 'shared']) {
      expect(new URL(countUrl(path, {})).searchParams.get('t')).toMatch(/^[A-Z]/)
    }
  })
})
