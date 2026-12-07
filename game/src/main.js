// main.js — boots the night: canvas, state, and the wiring between the
// rooms (scenes), the words (dialogue), the legs (walk), the hands (input),
// the storm (audio) and the story's rules (puzzles).

import { createState, hasItem, giveItem, takeItem, stormShare, GUST_BUDGET } from './state.js';
import { SCENES, sceneOf } from './scenes.js';
import { Dialogue } from './dialogue.js';
import { Walker } from './walk.js';
import { Sound } from './audio.js';
import { attachInput } from './input.js';
import { slotAt } from './inventory.js';
import { draw, chestDrumAt } from './render.js';
import * as puzzles from './puzzles.js';
import { applyShot } from './shots.js';
import { HARBOUR_LINES, LOSE_LINES, winLine } from './story.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const state = createState();
const dialogue = new Dialogue();
const walker = new Walker(300, SCENES.harbour.floorY);
const sound = new Sound();

let mouse = { x: 640, y: 400 };
let focusHotspot = null;
let choiceFocus = 0;
let losing = false;
let lastAnnounced = '';

const EXITS = new Set([
  'harbour:path', 'cottage:door', 'cottage:stair', 'lamp:stairdown', 'cellar:ladder',
]);

function announce() {
  const line = dialogue.current();
  if (!line) return;
  const text = `${line.who ? `${line.who}: ` : ''}${line.full}`;
  if (text !== lastAnnounced) {
    lastAnnounced = text;
    statusEl.textContent = text;
  }
}

function changeScene(id) {
  const from = state.scene;
  state.scene = id;
  const def = sceneOf(id);
  const at = def.enterAt[from] !== undefined ? def.enterAt[from] : def.walkMin + 60;
  walker.place(at, def.floorY);
  focusHotspot = null;
  puzzles.onEnterScene(eng, id);
}

function spendGust() {
  state.gusts += 1;
  sound.setStorm(stormShare(state));
}

function doWin() {
  state.winLine = winLine(state);
  state.endedAt = Date.now();
  state.screen = 'win';
}

function restart() {
  Object.assign(state, createState());
  losing = false;
  dialogue.close();
  walker.place(300, SCENES.harbour.floorY);
  state.screen = 'game';
  state.startedAt = Date.now();
  dialogue.say(HARBOUR_LINES.intro);
}

const eng = {
  state,
  say(lines, after) { dialogue.say(lines, after); },
  talk(lines, choices) { dialogue.talk(lines, choices); choiceFocus = 0; },
  give(id) { giveItem(state, id); },
  take(id) { takeItem(state, id); },
  has(id) { return hasItem(state, id); },
  goto(id) { changeScene(id); },
  sfx(name) { sound.sfx(name); },
  openOverlay(name) { state.overlay = name; },
  closeOverlay() { state.overlay = null; },
  clearSelected() { state.selected = null; },
  win() { doWin(); },
};

// ------------------------------------------------------------ hotspot logic
function visibleHotspots() {
  return sceneOf(state.scene).hotspots.filter((h) => h.visible(state));
}

function pickHotspot(x, y) {
  const list = visibleHotspots();
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    const [hx, hy, hw, hh] = h.rect;
    if (x >= hx && x <= hx + hw && y >= hy && y <= hy + hh) return h;
  }
  return null;
}

function activateHotspot(h) {
  const key = `${state.scene}:${h.id}`;
  walker.walkTo(h.walkTo[0], h.walkTo[1], () => {
    if (!EXITS.has(key)) spendGust();
    puzzles.act(eng, state.scene, h.id);
  });
}

function choiceRowAt(x, y) {
  if (!dialogue.choosing) return -1;
  if (x < 44 || x > 1194) return -1;
  const i = Math.floor((y - 636) / 25);
  return i >= 0 && i < dialogue.choices.length ? i : -1;
}

// ------------------------------------------------------------------- events
function onDown(point) {
  sound.ensure();
  mouse = point;
  if (state.screen === 'title') {
    state.screen = 'game';
    state.startedAt = Date.now();
    dialogue.say(HARBOUR_LINES.intro);
    return;
  }
  if (state.screen === 'win' || state.screen === 'lose') { restart(); return; }

  if (dialogue.choosing) {
    const row = choiceRowAt(point.x, point.y);
    if (row >= 0) dialogue.pick(row);
    return;
  }
  if (dialogue.active) { dialogue.advance(); return; }

  if (state.overlay === 'telescope') { state.overlay = null; return; }
  if (state.overlay === 'chest') {
    const drum = chestDrumAt(point.x, point.y);
    if (drum >= 0) puzzles.chestDrumClick(eng, drum);
    else state.overlay = null;
    return;
  }

  const slot = slotAt(state, point.x, point.y);
  if (slot) {
    state.selected = state.selected === slot ? null : slot;
    sound.sfx('tick');
    return;
  }

  const h = pickHotspot(point.x, point.y);
  if (h) { activateHotspot(h); return; }

  // empty floor: just walk there, and think nothing of it
  const def = sceneOf(state.scene);
  const x = Math.max(def.walkMin, Math.min(def.walkMax, point.x));
  walker.walkTo(x, def.floorY, null);
}

function onKey(event) {
  const code = event.code;
  if (code === 'Tab' || code === 'Space' || code.startsWith('Arrow')) event.preventDefault();
  sound.ensure();

  if (code === 'KeyM') { sound.setMuted(!sound.muted); return; }
  if (state.screen === 'title') {
    if (code === 'Enter' || code === 'Space') onDown({ x: 640, y: 400 });
    return;
  }
  if (state.screen === 'win' || state.screen === 'lose') {
    if (code === 'KeyR' || code === 'Enter') restart();
    return;
  }

  if (dialogue.choosing) {
    if (code === 'ArrowDown') choiceFocus = Math.min(dialogue.choices.length - 1, choiceFocus + 1);
    else if (code === 'ArrowUp') choiceFocus = Math.max(0, choiceFocus - 1);
    else if (code === 'Enter') dialogue.pick(choiceFocus);
    return;
  }
  if (dialogue.active) {
    if (code === 'Enter' || code === 'Space') dialogue.advance();
    else if (code === 'Escape' && !dialogue.after) dialogue.close();
    return;
  }
  if (code === 'Escape' && state.overlay) { state.overlay = null; return; }

  if (code === 'Tab') {
    const list = visibleHotspots();
    if (!list.length) return;
    const i = focusHotspot ? list.indexOf(focusHotspot) : -1;
    focusHotspot = list[(i + (event.shiftKey ? -1 + list.length : 1)) % list.length];
    mouse = {
      x: focusHotspot.rect[0] + focusHotspot.rect[2] / 2,
      y: focusHotspot.rect[1] + focusHotspot.rect[3] / 2,
    };
    return;
  }
  if (code === 'Enter' && focusHotspot) { activateHotspot(focusHotspot); return; }
  if (code === 'KeyI') {
    const first = state.inventory[0];
    if (first) { state.selected = state.selected === first ? null : first; sound.sfx('tick'); }
  }
}

attachInput(canvas, {
  move(point) { mouse = point; },
  down: onDown,
  key: onKey,
});

// --------------------------------------------------------------------- loop
function checkLose() {
  if (losing || state.screen !== 'game') return;
  if (state.gusts < GUST_BUDGET || state.lampStage >= 4) return;
  if (dialogue.active || state.overlay) return;
  losing = true;
  sound.sfx('horn');
  dialogue.say(LOSE_LINES, () => { state.screen = 'lose'; state.endedAt = Date.now(); });
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const t = now / 1000;

  walker.update(dt);
  dialogue.update(dt);
  checkLose();
  announce();

  const def = sceneOf(state.scene);
  let label = null;
  let hoverSlot = null;
  let choiceHover = -1;
  if (state.screen === 'game') {
    if (dialogue.choosing) choiceHover = choiceRowAt(mouse.x, mouse.y);
    else if (!dialogue.active && !state.overlay) {
      hoverSlot = slotAt(state, mouse.x, mouse.y);
      const h = pickHotspot(mouse.x, mouse.y);
      if (h) label = h.label(state);
      else if (focusHotspot) label = focusHotspot.label(state);
    }
  }

  draw(ctx, {
    s: state,
    t,
    walker,
    sceneDef: def,
    dialogue,
    mouse,
    label,
    hoverSlot,
    choiceHover: dialogue.choosing ? (choiceHover >= 0 ? choiceHover : choiceFocus) : -1,
    muted: sound.muted,
  });
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------- shots & hooks
const shotApplied = applyShot(state, {
  say(lines) { dialogue.say(lines); },
  place(x, y) { walker.place(x, y); },
});
if (!shotApplied) walker.place(300, SCENES.harbour.floorY);

window.__gullrock = { state, dialogue, walker, eng, puzzles, SCENES };
document.getElementById('test-result').textContent = 'gullrock-ready';
requestAnimationFrame(frame);
