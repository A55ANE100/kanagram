# Kanagram

**[Play it here](https://a55ane100.github.io/kanagram/)**

A daily Japanese word puzzle: seven hiragana tiles, and as many real words as you can make from them.

Everyone gets the same tiles each day. Basic vocabulary earns the day's five stamps, and any other valid word is a bonus. Each word you find shows its meaning. On a keyboard, press 1 to 7 to pick tiles, Backspace to undo and Enter to check.

## How it works

The site is fully static. Progress is saved in the player's own browser and never sent anywhere.

- `scripts/`: turns JMdict into the word list and the puzzle calendar
- `src/lib/`: game rules, saved progress and sharing, with tests
- `src/App.jsx`, `src/Game.jsx`: the screen

## Run it

```bash
npm install
npm run dev
```

`npm test` runs the tests and `npm run build` builds the static site into `dist/`.

## Rebuild the word data

The generated files in `src/data/` are included, so you only need this to update them. It needs Python 3.

```bash
mkdir -p data/raw
curl -L -o data/raw/JMdict_e.gz https://www.edrdg.org/pub/Nihongo/JMdict_e.gz
npm run words
npm run puzzles
```

- `src/data/words.json`: words JMdict marks as common, written in hiragana, 2 to 7 kana long. Rude, archaic and obsolete senses are left out. `easy` marks basic vocabulary.
- `src/data/puzzles.json`: 365 tile sets, each with at least 10 easy words. Rebuilding after a word list update changes the calendar.

## Logo

The two tiles read 仮名 (kana) and 瓦, the old kanji for "gram", which also means "tile". The characters are outlines from [Klee One](https://github.com/fontworks-fonts/Klee), an open-licence font.

## Credits

Word data comes from [JMdict](https://www.edrdg.org/jmdict/j_jmdict.html), the property of the [Electronic Dictionary Research and Development Group](https://www.edrdg.org/), used in conformance with the Group's [licence](https://www.edrdg.org/edrdg/licence.html) (CC BY-SA 4.0). `src/data/words.json` is adapted from it and is shared under the same licence.

## Licence

The code is under the [MIT licence](LICENSE). The word data keeps the licence described above.
