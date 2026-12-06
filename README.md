# The Last Light of Gull Rock

[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![make.fun rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Robekk/makefun-best-point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![make.fun reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Robekk/makefun-best-point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

An original point-and-click adventure built for the [make.fun bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000) — "Make the best point and click game".

## The story

Mira, a young lighthouse keeper, has one night to relight the great lamp of Gull Rock
before the storm ship runs out of sea. The lamp is dry, the oil and the lens-prism are
locked in Old Tam's sea-chest, and the retired keeper — who remembers everything you do —
is the only one who knows the order of it: oil, then fire, then glass.

## How to play

Serve `game/` with any static HTTP server and open `index.html` in a desktop browser
(no build step, no network requests, all art and sound drawn and synthesised in code):

```sh
cd game && python3 -m http.server 8080
```

- **Click** a glowing hotspot and Mira walks to it and uses it at once.
- **Tab** cycles the hotspots, **Enter** uses the focused one.
- **I** moves focus into the inventory; arrow keys move, **Enter** picks an object up.
- Click an inventory object, then click a hotspot, to use the object there.
- **Esc** closes dialogue. **R** starts a new night after the win.

The puzzle chain follows the story, not trial and error: unlock the sea-chest with the
brass key, oil the lamp, strike the tinderbox, fit the lens-prism, and find the ship
through the telescope. Old Tam's lines change with everything you have done.

## Layout

- `game/index.html` — the page; `game/src/main.js` boots the loop.
- `game/src/world.js` — the two scenes, their hotspots, and the fresh game state.
- `game/src/puzzle.js` — the story's state machine: chest, lamp, prism, ship, win.
- `game/src/dialogue.js` — the dialogue box and its fast typewriter.
- `game/src/inventory.js` — the inventory strip: what Mira carries.
- `game/src/input.js` — mouse and keyboard, walking, the talking cursor.
- `game/src/render.js` — every painted pixel: both scenes, Mira, Old Tam, the lamp.
- `game/src/audio.js` — synthesised WebAudio sounds (wind, chimes, foghorn).
- `game/src/shots.js` — the screenshot scenes (`?shot=cover|puzzle|win|cliff`).
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to `/output` and
  writes `/output/dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the kit's library, unchanged.

## License

MIT — see [LICENSE](LICENSE).
