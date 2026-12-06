// Boot and the one loop: the world advances in fixed 1/60 s steps, Mira walks to the
// hotspot she was sent to and uses it the moment she arrives, and the renderer paints
// what is there. The game moves between three screens: title, play and (inside play) won.
//
// ?shot=cover|puzzle|win|cliff stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.
// ?autotest=1 plays the whole puzzle chain through the real action handlers and writes
// PASS or FAIL into #test-result, so a headless browser can prove the game end to end.
import { VIEW_WIDTH, VIEW_HEIGHT, WALK_SPEED, createGameState, hotspotsForScene } from './world.js';
import { createRenderer, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createInput } from './input.js';
import { advanceDialogue, closeDialogue, openDialogue } from './dialogue.js';
import { applyHotspotAction } from './puzzle.js';
import { playSound } from './audio.js';
import { stageShot } from './shots.js';

const STEP = 1 / 60;
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const autotest = params.get('autotest') === '1';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const testResult = document.getElementById('test-result');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;

let state = createGameState();
const renderer = createRenderer(canvas);
const errors = [];
window.addEventListener('error', (event) => {
  errors.push(String(event.message || event.error || 'unknown error'));
});

/** What happens when a hotspot answers: show its line, play its sound, announce it. */
function handleAction(result) {
  if (!result) return;
  openDialogue(state, result.speaker, result.line);
  if (result.sound) playSound(result.sound);
  if (state.flags.won) playSound('win');
  announce(`${result.speaker}: ${result.line}`);
}

/** Screen readers (and anyone watching the page's text) hear the screen changes. */
function announce(message) {
  status.textContent = message;
}

const { input, arriveAndUse } = createInput(canvas, state, {
  onAction: handleAction,
  onAnnounce: announce,
  onWalkStart: () => {},
});

function runShot(name) {
  const screen = stageShot(name, state);
  let painted = 0;
  function paint() {
    renderer.draw(state, screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

/** Drive the whole puzzle chain through the real handlers, then report PASS or FAIL. */
async function runAutotest() {
  const failures = [];
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  function check(condition, label) {
    if (!condition) failures.push(label);
  }
  function act(hotspotId, itemId) {
    state.selectedItem = itemId || null;
    const hotspot = hotspotsForScene(state.scene).find((entry) => entry.id === hotspotId);
    state.mira.x = hotspot.walkTo;
    state.mira.targetX = hotspot.walkTo;
    handleAction(applyHotspotAction(state, hotspotId, itemId));
  }
  try {
    await wait(300);
    check(state.inventory.length === 2, 'starts with two inventory objects');
    act('tam');
    check(state.flags.metTam, 'Tam remembers the first meeting');
    act('chest', 'key');
    check(state.flags.chestUnlocked, 'chest unlocks with the brass key');
    check(state.inventory.some((item) => item.id === 'oilCan'), 'oil can gained from the chest');
    check(state.inventory.some((item) => item.id === 'prism'), 'lens-prism gained from the chest');
    act('lamp', 'tinderbox');
    check(!state.flags.lampLit, 'dry lamp refuses the tinderbox');
    act('lamp', 'oilCan');
    check(state.flags.lampOiled, 'lamp oils with the oil can');
    act('lamp', 'tinderbox');
    check(state.flags.lampLit, 'oiled lamp lights with the tinderbox');
    act('lamp', 'prism');
    check(state.flags.prismFitted, 'prism fits once the lamp burns');
    act('door');
    check(state.scene === 'cliffPath', 'door leads to the cliff path');
    act('ship');
    check(state.flags.shipSeen, 'ship seen from the cliff path');
    check(state.flags.won, 'win fires: lit lamp + prism + ship seen');
    act('doorBack');
    check(state.scene === 'lampRoom', 'door leads back to the lamp room');
    check(state.flags.won, 'win still holds after walking back');
    // One frame of the win state, so the test also proves the renderer paints it.
    renderer.draw(state, SCREEN_PLAY);
    await wait(200);
    renderer.draw(state, SCREEN_PLAY);
  } catch (err) {
    failures.push(`threw: ${err && err.message ? err.message : String(err)}`);
  }
  if (errors.length > 0) failures.push(`console errors: ${errors.join(' | ')}`);
  const verdict = failures.length === 0 ? 'PASS' : `FAIL: ${failures.join('; ')}`;
  testResult.textContent = verdict;
  document.title = verdict;
  window.__shotReady = true;
  window.__testResult = verdict;
}

function runGame() {
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  function startGame() {
    screen = SCREEN_PLAY;
    announce('Playing. Talk to Old Tam, open the sea-chest, and relight the lamp.');
  }

  function step() {
    state.time += STEP;
    const mira = state.mira;
    if (mira.walking) {
      const delta = mira.targetX - mira.x;
      const move = Math.sign(delta) * Math.min(Math.abs(delta), WALK_SPEED * STEP);
      mira.x += move;
      mira.step += STEP;
      mira.facing = delta >= 0 ? 1 : -1;
      if (Math.abs(mira.targetX - mira.x) < 2) {
        mira.x = mira.targetX;
        arriveAndUse();
      }
    }
    advanceDialogue(state, STEP);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      if (screen === SCREEN_PLAY) step();
      accumulator -= STEP;
    }
    renderer.draw(state, screen);
  }

  window.addEventListener('keydown', (event) => {
    if ((event.key === 'Enter' || event.key === ' ') && screen === SCREEN_TITLE) {
      startGame();
      event.preventDefault();
    } else if (event.key.toLowerCase() === 'r' && state.flags.won) {
      // Restart by refilling the state object in place: the input handlers already
      // hold this object, so a fresh object here would leave them talking to the old night.
      Object.assign(state, createGameState());
      screen = SCREEN_PLAY;
      announce('A new night on Gull Rock. The lamp is dark again.');
    }
  });
  canvas.addEventListener('click', () => {
    if (screen === SCREEN_TITLE) startGame();
  });

  announce('The Last Light of Gull Rock. Press Enter or click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else if (autotest) runAutotest();
else runGame();
