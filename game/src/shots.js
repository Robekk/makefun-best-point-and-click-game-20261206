// shots.js — the poses for the maker's screenshots, and nothing else.
// ?shot=cover|cellar|lamp|cliff arranges the night at a true moment of the
// story (real state, real dialogue, real inventory) for the camera; the
// game a player gets never passes through here.

import { giveItem } from './state.js';
import { HARBOUR_LINES } from './story.js';

export function applyShot(state, helpers) {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (!shot) return false;
  state.screen = 'game';
  state.startedAt = Date.now();
  switch (shot) {
    case 'cover':
      // posed mid-evening, no dialogue open: both figures stand clear of
      // the dialogue box, the hotspots glint, and the strip shows the two
      // objects she is carrying — the checklist in a single frame
      state.scene = 'cottage';
      state.tam.met = true;
      state.tam.greeted = true;
      state.tam.whistle = true;
      giveItem(state, 'whistle');
      giveItem(state, 'kettle');
      helpers.place(700, 702);
      return true;
    case 'cellar':
      state.scene = 'cellar';
      state.cellarSeen = true;
      state.cellarUnlocked = true;
      giveItem(state, 'hook');
      giveItem(state, 'smallkey');
      helpers.place(560, 712);
      return true;
    case 'lamp':
      state.scene = 'lamp';
      state.lampSeen = true;
      state.lampStage = 3;
      state.gusts = 24;
      giveItem(state, 'tinderbox');
      giveItem(state, 'crank');
      helpers.place(430, 702);
      return true;
    case 'cliff':
      state.scene = 'harbour';
      state.gusts = 18;
      giveItem(state, 'whistle');
      giveItem(state, 'oilcask');
      helpers.place(760, 692);
      helpers.say(HARBOUR_LINES.telescopeNear);
      return true;
    default:
      return false;
  }
}
