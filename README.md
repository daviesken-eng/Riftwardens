# Riftwardens

A sci-fi fantasy tower defense game for phones, played in portrait with touch. Hold the Sun Core through 25 waves, with a boss every fifth wave, then keep going in endless mode.

The whole game is `index.html`. It has no dependencies and loads nothing from the network.

## Play offline on a phone

1. Open the hosted address once while online (GitHub Pages serves this repository).
2. iPhone: in Safari, tap Share, then "Add to Home Screen".
   Android: in Chrome, open the menu, then "Add to Home screen" or "Install app".
3. Launch it from the home screen. It now starts with no connection.

`sw.js` keeps the offline copy and `manifest.webmanifest` describes the home-screen app.

## Updating

After changing the game, raise `VERSION` near the top of the script in `index.html`. Installed copies fetch the page fresh whenever they have a connection, and an open copy compares its `VERSION` with the hosted one when it comes back to the front, then reloads on the title screen. The version is shown at the bottom of the title screen.
