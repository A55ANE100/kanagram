import { stampsFor } from './stamps.js'

export function shareText(number, { basic, bonus, goal, complete }, url) {
  return [
    `Kanagram #${number}`,
    // 💮 is the "well done" stamp Japanese teachers use.
    stampsFor(basic, goal).map((s) => (s.earned ? '💮' : '⬜')).join('') +
      (complete ? '🏆' : ''),
    `${basic}/${goal} words${bonus ? ` + ${bonus} bonus` : ''}`,
    url,
  ].join('\n')
}

/** Returns 'shared', 'copied', 'cancelled' or 'failed'. */
export async function share(text) {
  // Phones get the share sheet; computers get the clipboard.
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ text })
      return 'shared'
    } catch (error) {
      if (error.name === 'AbortError') return 'cancelled'
    }
  }
  try {
    await navigator.clipboard.writeText(text)
    return 'copied'
  } catch {
    return 'failed'
  }
}
