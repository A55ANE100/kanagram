// Praise a learner can pick up along the way, easiest to earn first.
const LEVELS = [
  { kana: 'いいね', meaning: 'nice', share: 0.1 },
  { kana: 'すごい', meaning: 'amazing', share: 0.25 },
  { kana: 'さすが', meaning: 'impressive', share: 0.5 },
  { kana: 'たつじん', meaning: 'master', share: 0.75 },
  { kana: 'かんぺき', meaning: 'perfect', share: 1 },
]

/** What the calendar keeps for a day when every word was found, bonus words included. */
export const GOLD = 6

/** The day's stamps, with how many basic words each needs. */
export function stampsFor(basic, goal) {
  return LEVELS.map(({ kana, meaning, share }) => {
    const needs = Math.ceil(goal * share)
    return { kana, meaning, needs, earned: basic >= needs }
  })
}
