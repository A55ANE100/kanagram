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

// The actions below return 'shared', 'copied', 'cancelled' or 'failed'.

/** Phones get the share sheet; computers copy instead. */
export const canSharePicture = (file) =>
  matchMedia('(pointer: coarse)').matches && Boolean(navigator.canShare?.({ files: [file] }))

export async function sharePicture(file, text) {
  try {
    await navigator.share({ files: [file], text })
    return 'shared'
  } catch (error) {
    return error.name === 'AbortError' ? 'cancelled' : 'failed'
  }
}

export async function copyPicture(file) {
  try {
    await navigator.clipboard.write([new ClipboardItem({ [file.type]: file })])
    return 'copied'
  } catch {
    return 'failed'
  }
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return 'copied'
  } catch {
    return 'failed'
  }
}
