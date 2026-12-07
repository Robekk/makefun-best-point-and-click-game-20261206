// state.js — the whole night in one object: where Mira is, what she carries,
// what Old Tam remembers, and how close the storm has come.
// Everything else in the game reads or changes this; nothing else keeps score.

export const ITEMS = {
  whistle:   { name: "Keeper's whistle",  blurb: "Brass, on a tarred cord. Every keeper of Gull Rock carried one." },
  kettle:    { name: 'Iron kettle',       blurb: "Black with soot. It has sung on Tam's stove for forty years." },
  cloth:     { name: 'Lens cloth',        blurb: "Soft as a sail's hem. For glass that must not be scratched." },
  ironkey:   { name: 'Cellar key',        blurb: "A heavy iron key, cold as the sea it hangs over." },
  smallkey:  { name: 'Small brass key',   blurb: "No bigger than a wren's bone. It fits a small, patient lock." },
  hook:      { name: 'Boat hook',         blurb: "Ash wood and brass. For reaching what the tide keeps." },
  oilcask:   { name: 'Cask of lamp oil',  blurb: "Sealed and sloshing. Enough for one bright night." },
  tinderbox: { name: 'Tinderbox',         blurb: "Flint, steel and char-cloth, dry in their tin after all." },
  crank:     { name: 'Lens crank',        blurb: "The handle that aims the great lens. It has not turned in years." },
  trimmer:   { name: 'Wick trimmer',      blurb: "Tam's own. A trimmed wick burns tall and clean." },
};

// The storm is the clock: every real use of a hotspot spends one gust.
// Spend them all and the Wren reaches the reef in the dark.
export const GUST_BUDGET = 46;

export function createState() {
  return {
    screen: 'title',           // 'title' | 'game' | 'win' | 'lose'
    scene: 'harbour',
    overlay: null,             // null | 'telescope' | 'chest'
    chestDrums: [0, 0, 0, 0],  // the combination drums on Tam's sea-chest
    chestOpen: false,
    inventory: [],
    selected: null,            // inventory item currently in Mira's hand
    gusts: 0,
    lampStage: 0,              // 0 dry · 1 oiled · 2 polished · 3 lit · 4 aimed (won)
    kettleFilled: false,
    kettleHot: false,
    cellarUnlocked: false,
    lockerOpen: false,
    caskTaken: false,
    doorKnocks: 0,             // the cottage door remembers being knocked on
    tam: {
      met: false,              // Mira has come through the cottage door
      whistle: false,          // she showed him the keeper's whistle
      lamp: false,             // he has told her the order of the lighting
      chest: false,            // he has spoken of the sea-chest
      cellar: false,           // he has spoken of the tide cellar
      mat: false,              // he has said "mind the mat"
      accident: false,         // he has told her about the night he fell
      tea: false,              // she brought him his tea
    },
    miraAt: { x: 300, y: 0 },  // y is filled in from the scene's floor line
    startedAt: 0,
    endedAt: 0,
    winLine: '',
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  state.inventory = state.inventory.filter((held) => held !== id);
  if (state.selected === id) state.selected = null;
}

export function stormShare(state) {
  return Math.min(1, state.gusts / GUST_BUDGET);
}

// The mail boat closes on the rock as the gusts are spent: cables out, by feel.
export function wrenCables(state) {
  const left = Math.max(0, GUST_BUDGET - state.gusts);
  return Math.max(1, Math.round((left / GUST_BUDGET) * 9));
}
