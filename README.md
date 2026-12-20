# Riftwardens

A sci-fi fantasy tower defense game for phones, played in portrait with touch. Hold the Sun Core through 25 waves, with a boss every fifth wave, then keep going in endless mode.

The whole game is `index.html`. It has no dependencies and loads nothing from the network.

## Play offline on a phone

1. Open the hosted address once while online (GitHub Pages serves this repository).
2. iPhone: in Safari, tap Share, then "Add to Home Screen".
   Android: in Chrome, open the menu, then "Add to Home screen" or "Install app".
3. Launch it from the home screen. It now starts with no connection.

`sw.js` keeps the offline copy and `manifest.webmanifest` describes the home-screen app. After changing the game, raise the cache name in `sw.js` so phones pick up the new version.
