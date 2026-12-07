# The Last Light of Gull Rock

[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![make.fun rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Robekk/makefun-best-point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![make.fun reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Robekk/makefun-best-point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

An original point-and-click adventure built for the [make.fun bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000) — "Make the best point and click game".

## The story

One stormy night on Gull Rock. The mail boat *Wren* is running for home through a
rising gale, the great lamp is dark, and the only keeper on the rock is Mira — the
old keeper's granddaughter — with a retired keeper, Old Tam, who remembers
everything she does and says so.

The lamp keeps Tam's order, not Mira's: **oil, glass, fire, aim**. The oil cask
floats in the flooded tide cellar; the lens cloth and cellar key sleep in Tam's
sea-chest, whose four brass drums want the year the light first shone; the
tinderbox and the lens crank wait in a drowned locker whose key lives under the
doormat. And the storm is a clock: every errand spends a gust, and if the gusts
run out before the beam goes out across the water, the Wren strikes the reef.

## How to play

Serve `game/` with any static HTTP server and open `index.html` in a desktop
browser. No build step, no network requests: every picture is painted and every
sound synthesised in code.

```sh
cd game && python3 -m http.server 8080
```

- **Click** a hotspot and Mira walks to it and uses it at once. Hovering names
  what would answer back.
- **Click an object** in the inventory strip, then click where it belongs.
- **Talk to Old Tam** more than once: his answers change with what you have
  shown him, asked him, and brought him. (He takes his tea strong.)
- **Tab** cycles hotspots, **Enter** uses the focused one, **I** selects the
  first carried object, **Esc** steps back, **M** mutes, **R** plays the night
  again from the end screens.

## Layout

- `game/index.html` — the page. `game/src/main.js` boots and wires the night.
- `game/src/state.js` — the whole game state: flags, inventory, Tam's memory,
  the storm budget.
- `game/src/story.js` — every spoken line, chosen by what has already happened.
- `game/src/scenes.js` — the four rooms (harbour, cottage, tide cellar, lamp
  room), their floors and hotspots.
- `game/src/puzzles.js` — what every hotspot does: the story's state machine.
- `game/src/render.js` — every painted pixel: scenes, keepers, weather, beam.
- `game/src/walk.js` — Mira's legs. `game/src/input.js` — mouse and keyboard.
- `game/src/dialogue.js` — the dialogue box, its typewriter, Tam's choices.
- `game/src/inventory.js` — the inventory strip and its painted icons.
- `game/src/audio.js` — WebAudio synthesis: wind, rain, bell, horn, music box.
- `game/src/shots.js` — the screenshot poses (`?shot=cover|cellar|lamp|cliff`).
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the
  output and writes `dossier.json` with the vendored library.
- `vendor/makefun-game.ts` — the kit's library, unchanged.

## License

MIT — see [LICENSE](LICENSE).
