# Rift Arcade

Neon sci-fi fantasy games for phones, played in portrait with touch. They install to the home screen and run offline.

- **Riftwardens** (`wardens/`): tower defense. Eight maps, 25 waves, a boss every fifth wave, then endless mode.
- **Sunspark** (`sunspark/`): brick breaker. 25 levels in five worlds, a boss every fifth level.
- **Voidswarm** (`voidswarm/`): survivor arena. Steer with one thumb, weapons fire themselves, a boss every 90 seconds, about eight minutes a run. Five wardens and a workshop of lasting upgrades.
- **Prismway** (`prismway/`): light puzzle. 60 puzzles in five worlds, no timer.

`index.html` is the front page. Each game is a single HTML file with no dependencies.

## Play offline on a phone

1. Open the hosted address once while online (GitHub Pages serves this repository).
2. iPhone: in Safari, tap Share, then "Add to Home Screen".
   Android: in Chrome, open the menu, then "Add to Home screen" or "Install app".
3. Launch it from the home screen. It now starts with no connection.

## Updating

Raise `VERSION` in `shell.js` with every release. Installed copies fetch pages fresh whenever they have a connection, and an open copy compares its version with the hosted one when it comes back to the front, then reloads on a title screen. The version is shown at the bottom of each title screen.

The `VERSION` comment at the top of `index.html` is only for copies installed before the front page existed (1.3). Keep it.

## Moving progress

Phones store saves separately for each web address. "Move progress" on the front page copies every game's save as one code to paste elsewhere. A new game's save keys must be added to `SAVES` in `index.html`.

## Prismway puzzles

The 60 boards are built by `node tools/make-prismway-levels.js`, which uses the game's own light rules to prove each one can be solved. Add `--check` to test the current boards without changing them. Rebuilding replaces every board, so players' stars would no longer match.

## Adding a game

Put it in its own folder, load `../shell.js`, set `Shell.canReload` so a run is never interrupted, add its page to `FILES` in `sw.js` (and raise the cache name), and add a card to `index.html`.
