// scenes.js — the four rooms of the night: where Mira may walk, and what in
// each room answers to a click. A hotspot's label is a function of the story
// so far, so the cursor always says what would answer back right now.

function hs(id, rect, walkTo, label, visible) {
  return { id, rect, walkTo, label, visible: visible || (() => true) };
}

export const SCENES = {
  harbour: {
    title: 'The Harbour Steps',
    floorY: 692,
    walkMin: 56,
    walkMax: 1228,
    miraScale: 1,
    enterAt: { harbour: 300, cottage: 1170 },
    hotspots: [
      hs('mailbox', [148, 462, 96, 128], [196, 692],
        (s) => (s.inventory.includes('whistle') ? "Keeper's mailbox (empty)" : "Keeper's mailbox")),
      hs('pump', [418, 512, 84, 118], [462, 692], () => 'Harbour pump'),
      hs('rocks', [24, 566, 128, 84], [120, 692], () => 'The reef — Gull Rock'),
      hs('bell', [872, 292, 116, 158], [930, 692], () => 'Harbour bell'),
      hs('telescope', [1076, 424, 84, 116], [1118, 692], () => 'Telescope'),
      hs('path', [1152, 128, 128, 420], [1196, 692], () => 'Cliff path — up to the cottage', ),
    ],
  },

  cottage: {
    title: "Old Tam's Cottage",
    floorY: 702,
    walkMin: 56,
    walkMax: 1228,
    miraScale: 1.04,
    enterAt: { harbour: 180, cellar: 415, lamp: 130 },
    hotspots: [
      hs('stair', [36, 108, 158, 240], [128, 702], () => 'Lamp stair — up'),
      hs('lantern', [228, 292, 56, 112], [256, 702], () => 'Storm lantern'),
      hs('chest', [330, 468, 224, 148], [442, 702],
        (s) => (s.chestOpen ? 'Sea-chest (open)' : "Tam's sea-chest")),
      hs('trapdoor', [596, 646, 176, 48], [684, 702],
        (s) => (s.cellarUnlocked ? 'Tide cellar — down' : 'Tide-cellar door (locked)')),
      hs('doormat', [806, 652, 176, 38], [894, 702], () => 'Worn doormat'),
      hs('tam', [986, 356, 128, 264], [930, 702], () => 'Talk to Old Tam'),
      hs('kettle', [1150, 388, 78, 58], [1150, 702], () => 'Iron kettle',
        (s) => !s.inventory.includes('kettle')),
      hs('stove', [1096, 442, 184, 178], [1188, 702], () => "Tam's stove"),
      hs('door', [1150, 120, 110, 230], [1180, 702], () => 'Cottage door — out to the harbour'),
    ],
  },

  cellar: {
    title: 'The Tide Cellar',
    floorY: 712,
    walkMin: 56,
    walkMax: 1228,
    miraScale: 1.02,
    enterAt: { cottage: 1180 },
    hotspots: [
      hs('hook', [116, 322, 62, 186], [150, 712], () => 'Boat hook',
        (s) => !s.inventory.includes('hook')),
      hs('locker', [404, 462, 176, 138], [492, 712],
        (s) => (s.lockerOpen ? 'Drowned locker (open)' : 'Drowned locker')),
      hs('barrels', [648, 424, 184, 176], [740, 712], () => 'Barrels'),
      hs('cask', [936, 548, 140, 92], [1000, 712],
        (s) => (s.caskTaken ? 'The flood, settling' : 'Oil cask (adrift)')),
      hs('water', [60, 600, 300, 60], [200, 712], () => 'The flood water'),
      hs('ladder', [1146, 190, 112, 320], [1196, 712], () => 'Ladder — up to the cottage'),
    ],
  },

  lamp: {
    title: 'The Lamp Room',
    floorY: 702,
    walkMin: 56,
    walkMax: 1228,
    miraScale: 1,
    enterAt: { cottage: 130 },
    hotspots: [
      hs('stairdown', [44, 420, 128, 190], [118, 702], () => 'Stair — down to the cottage'),
      hs('logbook', [196, 516, 116, 72], [254, 702], () => "Keeper's log"),
      hs('lamp', [508, 168, 264, 342], [640, 702], (s) => {
        if (s.selected === 'oilcask' && s.lampStage === 0) return 'Pour the lamp oil';
        if (s.selected === 'cloth' && s.lampStage === 1) return 'Polish the great lens';
        if (s.selected === 'tinderbox' && s.lampStage === 2) return 'Light the lamp';
        if (s.selected === 'crank' && s.lampStage === 3) return 'Aim the light — turn the crank';
        return ['The great lamp (dry)', 'The great lamp (oiled)', 'The great lamp (polished)',
          'The great lamp (LIT)', 'The great lamp'][s.lampStage];
      }),
      hs('window', [948, 140, 228, 268], [1062, 702], () => 'The strait window'),
    ],
  },
};

export function sceneOf(id) {
  return SCENES[id];
}

export function hotspotAt(scene, x, y) {
  // Later hotspots in the list sit in front of earlier ones.
  for (let i = scene.hotspots.length - 1; i >= 0; i -= 1) {
    const h = scene.hotspots[i];
    const [hx, hy, hw, hh] = h.rect;
    if (x >= hx && x <= hx + hw && y >= hy && y <= hy + hh) return h;
  }
  return null;
}
