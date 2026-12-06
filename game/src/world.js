// The world of Gull Rock: two painted scenes, their hotspots, and the fresh game state.
// A hotspot is a named, visible thing Mira can walk to and use. Its label is what the cursor
// says when it hovers, so every hotspot reads as usable before it is ever clicked.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;
export const SCENE_HEIGHT = 648;
export const FLOOR_Y = 500;
export const WALK_SPEED = 300;

/** A rectangle hit area: { x, y, w, h }. */
function rect(x, y, w, h) {
  return { x, y, w, h };
}

/**
 * Hotspots of the lamp room, in paint order (the lamp is the room's focal point, so it is
 * listed where the eye lands). `walkTo` is where Mira stands to use it.
 */
export const LAMP_ROOM_HOTSPOTS = [
  {
    id: 'telescope',
    label: 'Brass telescope',
    verb: 'Look through the telescope',
    area: rect(118, 200, 218, 280),
    walkTo: 300,
  },
  {
    id: 'tam',
    label: 'Old Tam, the retired keeper',
    verb: 'Talk to Old Tam',
    area: rect(372, 360, 128, 150),
    walkTo: 470,
  },
  {
    id: 'lamp',
    label: 'The great lamp',
    verb: 'Use the great lamp',
    area: rect(548, 240, 184, 260),
    walkTo: 640,
  },
  {
    id: 'chest',
    label: 'Locked sea-chest',
    verb: 'Open the sea-chest',
    area: rect(896, 380, 196, 126),
    walkTo: 960,
  },
  {
    id: 'door',
    label: 'Door to the cliff path',
    verb: 'Step out to the cliff path',
    area: rect(1136, 170, 122, 330),
    walkTo: 1170,
  },
];

/** Hotspots of the cliff path, the game's second scene. */
export const CLIFF_PATH_HOTSPOTS = [
  {
    id: 'lantern',
    label: 'Storm lantern post',
    verb: 'Look at the storm lantern',
    area: rect(96, 290, 132, 214),
    walkTo: 190,
  },
  {
    id: 'gulls',
    label: 'Gulls over the rocks',
    verb: 'Watch the gulls',
    area: rect(300, 96, 220, 140),
    walkTo: 400,
  },
  {
    id: 'ship',
    label: 'The storm ship',
    verb: 'Watch the storm ship',
    area: rect(700, 190, 360, 130),
    walkTo: 830,
  },
  {
    id: 'doorBack',
    label: 'Door back to the lamp room',
    verb: 'Go back inside',
    area: rect(1140, 190, 120, 310),
    walkTo: 1170,
  },
];

/** Hotspots of the scene Mira is standing in right now. */
export function hotspotsForScene(scene) {
  return scene === 'cliffPath' ? CLIFF_PATH_HOTSPOTS : LAMP_ROOM_HOTSPOTS;
}

/** The hotspot whose area holds point (x, y) in the current scene, or null. */
export function hotspotAt(state, x, y) {
  for (const hotspot of hotspotsForScene(state.scene)) {
    const a = hotspot.area;
    if (x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h) return hotspot;
  }
  return null;
}

/**
 * A fresh game state. Flags are the story's memory: what Mira has done, what Old Tam
 * remembers, and what the lamp still needs. The inventory always starts with two objects.
 */
export function createGameState() {
  return {
    scene: 'lampRoom',
    mira: { x: 640, y: FLOOR_Y, targetX: 640, walking: false, facing: -1, step: 0 },
    flags: {
      metTam: false,
      chestUnlocked: false,
      lampOiled: false,
      lampLit: false,
      prismFitted: false,
      shipSeen: false,
      won: false,
    },
    inventory: [
      { id: 'key', name: 'Brass Key' },
      { id: 'tinderbox', name: 'Tinderbox' },
    ],
    selectedItem: null,
    inventoryFocus: -1,
    dialogue: null,
    hoveredHotspot: null,
    focusedHotspot: 0,
    pendingAction: null,
    mouse: { x: -1, y: -1, inside: false },
    time: 0,
    beamAngle: 0,
    winShownAt: 0,
  };
}
