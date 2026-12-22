// Anonymous player counts, sent to GoatCounter (https://www.goatcounter.com).
// No cookies or IDs, and no outside script: just one small request per event.
const ENDPOINT = 'https://a55ane100.goatcounter.com/count'

// Only the official site counts, so local runs and forks never add to its numbers.
const OFFICIAL_HOST = 'a55ane100.github.io'

/** Players whose browser asks not to be tracked are left out, and so are bots. */
export function shouldCount(nav, host) {
  return (
    host === OFFICIAL_HOST && !nav.globalPrivacyControl && nav.doNotTrack !== '1' && !nav.webdriver
  )
}

export function countUrl(path, { event, referrer = '' }) {
  const query = new URLSearchParams({ p: path, rnd: Math.random().toString(36).slice(2, 7) })
  if (event) query.set('e', 'true')
  if (referrer) query.set('r', referrer)
  return `${ENDPOINT}?${query}`
}

function send(path, options) {
  try {
    if (shouldCount(navigator, location.hostname)) navigator.sendBeacon(countUrl(path, options))
  } catch {
    // Counting must never get in the way of the game.
  }
}

export const countVisit = () => send('/kanagram/', { event: false, referrer: document.referrer })

/** `name` is 'played', 'finished' or 'shared'. */
export const countEvent = (name) => send(name, { event: true })
