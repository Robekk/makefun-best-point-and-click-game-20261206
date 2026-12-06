// The screenshot scenes behind ?shot=cover|puzzle|win|cliff. Each one sets the real game
// state — the same flags, inventory and dialogue a player would reach by playing — and the
// renderer then paints exactly what a player would see at that moment. Nothing is faked:
// every frame is the game's own code, at a state the rules can really reach.

import { hotspotsForScene } from './world.js';
import { openDialogue } from './dialogue.js';

/** Open a line and type it out in full: a screenshot must show the whole line. */
function openFullDialogue(state, speaker, line) {
  openDialogue(state, speaker, line);
  state.dialogue.shown = line.length;
  state.dialogue.done = true;
}

/** Set `state` to the named scene and return the screen to draw over it. */
export function stageShot(name, state) {
  const flags = state.flags;
  if (name === 'puzzle') {
    flags.chestUnlocked = true;
    state.inventory.push({ id: 'oilCan', name: 'Oil Can' });
    state.inventory.push({ id: 'prism', name: 'Lens-Prism' });
    flags.lampOiled = true;
    state.inventory = state.inventory.filter((item) => item.id !== 'oilCan');
    state.mira.x = 640;
    state.mira.targetX = 640;
    state.mira.facing = 1;
    state.selectedItem = 'tinderbox';
    openFullDialogue(state, 'Old Tam', 'Oiled, is she? Then strike the tinderbox and stand back. First light after a long dark always makes an old man blink.');
    return 'play';
  }
  if (name === 'win') {
    flags.chestUnlocked = true;
    flags.lampOiled = true;
    flags.lampLit = true;
    flags.prismFitted = true;
    flags.shipSeen = true;
    flags.won = true;
    state.inventory = state.inventory.filter((item) => item.id !== 'oilCan' && item.id !== 'prism');
    state.mira.x = 700;
    state.mira.targetX = 700;
    state.mira.facing = -1;
    state.winShownAt = 0;
    openFullDialogue(state, 'Mira', 'The prism slots home — and the lamp’s light sharpens into a single white road across the sea.');
    return 'play';
  }
  if (name === 'cliff') {
    flags.shipSeen = true;
    state.scene = 'cliffPath';
    state.mira.x = 830;
    state.mira.targetX = 830;
    state.mira.facing = -1;
    openFullDialogue(state, 'Mira', 'There — between the waves. The storm ship, sails reefed, blind in the storm. She will never find the harbour while our lamp is dark.');
    return 'play';
  }
  // The cover: the whole game in one frame — painted scene, Mira, three glowing hotspots
  // with their names, a dialogue line from Old Tam, and two objects in the inventory strip.
  flags.metTam = true;
  state.mira.x = 560;
  state.mira.targetX = 560;
  state.mira.facing = 1;
  state.hoveredHotspot = hotspotsForScene('lampRoom')[0];
  state.mouse = { x: 227, y: 340, inside: true };
  openFullDialogue(state, 'Old Tam', 'So. The new keeper. Listen well, girl — the lamp is dry, the chest holds the oil and the prism, and the ship out there is running out of sea. In that order. Go on.');
  return 'play';
}
