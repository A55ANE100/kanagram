<div align="center">

<img src="public/logo.svg" width="120" alt="Kanagram logo: two tiles reading 仮名 and 瓦">

# Kanagram

**Seven hiragana tiles a day. How many Japanese words can you make?**

[![Tests](https://github.com/A55ANE100/kanagram/actions/workflows/deploy.yml/badge.svg)](https://github.com/A55ANE100/kanagram/actions/workflows/deploy.yml)
[![Code licence: MIT](https://img.shields.io/badge/code-MIT-1d6b4c)](LICENSE)
[![Word data: CC BY-SA 4.0](https://img.shields.io/badge/word_data-CC_BY--SA_4.0-1d6b4c)](#credits-and-licences)

### [▶ Play today's puzzle](https://playkanagram.pages.dev/)

Free, in your browser, with no sign-up.

<img src="docs/demo.gif" width="820" alt="Spelling あう, よく and しごと on a laptop, which earns the first stamp, then using a hint to find あく. A calendar is on the left and the words found so far are on the right.">

</div>

## Why Kanagram?

Most tools for learning Japanese vocabulary are flashcards. Kanagram is a word game instead: you dig words out of your own memory, and each one you find shows you what it means.

- 🧩 **A new puzzle every day**, the same for everyone
- 📖 **Learn as you play**, with meanings for more than 15,000 common words
- 🌱 **Beginner friendly**: two kana is enough, and basic vocabulary is what counts
- 💮 **Five stamps to earn**, from いいね (nice) to かんぺき (perfect), plus a gold one for finding every word
- 💡 **Three hints a day**, each giving a word's meaning and length
- 📅 **A calendar** that marks the days you played and your current streak
- 📣 **Share your result** as a picture card, without giving away any answers
- 🌗 **Light and dark mode**, on phones and computers
- 🔒 **Private**: no account, no cookies and no ads. Your progress stays in your browser

<div align="center">
<img src="docs/laptop.png" width="600" alt="Kanagram in dark mode on a laptop">
<img src="docs/phone.png" width="175" alt="Kanagram in light mode on a phone">
</div>

## How to play

1. Tap tiles to spell a word. You don't need to use them all.
2. Press **Check word** to see what it means.
3. Use the same tiles again to find more words and earn stamps.

Small and voiced kana are their own tiles, so っ is not つ and が is not か. Verbs count in their dictionary form, like たべる.

On a keyboard, press <kbd>1</kbd> to <kbd>7</kbd> to pick tiles, <kbd>Backspace</kbd> to undo and <kbd>Enter</kbd> to check.

## Run it yourself

You need [Node.js](https://nodejs.org/) 22.12 or later.

```bash
git clone https://github.com/A55ANE100/kanagram.git
cd kanagram
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the game locally |
| `npm test` | Runs the tests |
| `npm run build` | Builds the static site into `dist/` |
| `npm run words` | Rebuilds the word list from JMdict |
| `npm run puzzles` | Rebuilds the puzzle calendar |

## How it works

There is no server. Everything is worked out ahead of time and served as static files.

```mermaid
flowchart TD
  A[JMdict dictionary] -->|build_words.py| B[words.json]
  B -->|build_puzzles.js| C[puzzles.json]
  B --> D[React app]
  C --> D
  D -->|tests pass| E[Cloudflare Pages]
```

- **Words:** [`build_words.py`](scripts/build_words.py) keeps the words JMdict marks as common, written in hiragana and 2 to 7 kana long. It leaves out rude, archaic and obsolete senses.
- **Puzzles:** [`build_puzzles.js`](scripts/build_puzzles.js) picks 365 sets of tiles, each with at least 10 basic words. The date decides which one you get.
- **Rules:** [`src/lib`](src/lib) holds the game logic, separate from the screen and covered by tests.
- **Player counts:** the site counts visits, and how many puzzles are started, finished and shared, using [GoatCounter](https://www.goatcounter.com/). It uses no cookies and never sends your words or progress. Browsers that ask not to be tracked aren't counted, and neither are copies of this project. See [`stats.js`](src/lib/stats.js).
- **Deployment:** changes reach `main` only after the tests pass, and Cloudflare Pages then puts them live. The old GitHub Pages address sends people to the new one.

<details>
<summary><strong>Updating the word data</strong></summary>

The generated files are included, so you only need this to refresh them. It also needs Python 3.

```bash
mkdir -p data/raw
curl -L -o data/raw/JMdict_e.gz https://www.edrdg.org/pub/Nihongo/JMdict_e.gz
npm run words
npm run puzzles
```

Rebuilding the puzzles after a word list update changes the calendar, including today's puzzle.

</details>

## What's next

- [ ] Timed mode: find all the words before the time runs out
- [ ] Other languages: menus and word meanings in French, German, Spanish and more
- [ ] Katakana words
- [ ] Practice mode without the daily limit
- [ ] Difficulty levels

## Make something of your own

Feel free to use this code in your own projects. Turn it into a game for Korean or Spanish, build a different kind of word puzzle, or just borrow the parts you like. You don't need to ask, **just credit this repo**.

- **The code** is under the MIT licence, so you can use, change and even sell what you make. Keep the [licence notice](LICENSE), which links back here, and please add a line like this to your README:

  > Based on [Kanagram](https://github.com/A55ANE100/kanagram) by A55ANE100

- **The word list** comes from JMdict and has its own terms: credit the source, and share your version of the list under the same licence. See [Credits and licences](#credits-and-licences).

If you make something with it, I'd love to see it. [Open an issue](https://github.com/A55ANE100/kanagram/issues) and show me!

## Contributing

Ideas, bug reports and pull requests are welcome. If a word is missing or has an odd meaning, [open an issue](https://github.com/A55ANE100/kanagram/issues) with the word and what you expected. For code changes, please run `npm test` first.

If Kanagram helps you learn a word or two, a ⭐ helps other learners find it.

## Credits and licences

- **Word data** comes from [JMdict](https://www.edrdg.org/jmdict/j_jmdict.html), the property of the [Electronic Dictionary Research and Development Group](https://www.edrdg.org/), used in conformance with the Group's [licence](https://www.edrdg.org/edrdg/licence.html). `src/data/words.json` is adapted from it and shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- **Logo:** 仮名 means kana, and 瓦 is an old way to write "gram" that also means "tile". The characters are drawn from [Klee One](https://github.com/fontworks-fonts/Klee), an open-licence font.
- **Code** is under the [MIT licence](LICENSE).
