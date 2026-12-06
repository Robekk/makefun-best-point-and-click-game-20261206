// Input: mouse and keyboard, both first-class. Click a hotspot and Mira walks to it and
// uses it at once; Tab cycles the hotspots, Enter uses the focused one, I moves focus into
// the inventory, Esc closes dialogue. The cursor always says what will answer back.

import { hotspotAt, hotspotsForScene } from './world.js';
import { slotAt, toggleSlot } from './inventory.js';
import { closeDialogue, dialogueOpen, pressDialogue } from './dialogue.js';
import { DIALOGUE_BOX } from './dialogue.js';
import { applyHotspotAction } from './puzzle.js';
import { ensureAudio, playSound } from './audio.js';

export const ACTION_NONE = 0;

/**
 * Wire the canvas up. `hooks` is what the game loop owns: onAction(result) when a hotspot
 * answers, onAnnounce(text) for the status line, and onWalkStart() when Mira sets off.
 * Returns the live input state the renderer reads for hover and focus rings.
 */
export function createInput(canvas, state, hooks) {
  const input = { hovered: null, focused: 0 };

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function pointInDialogueBox(x, y) {
    return state.dialogue
      && x >= DIALOGUE_BOX.x && x <= DIALOGUE_BOX.x + DIALOGUE_BOX.w
      && y >= DIALOGUE_BOX.y && y <= DIALOGUE_BOX.y + DIALOGUE_BOX.h;
  }

  function useHotspot(hotspot) {
    const result = applyHotspotAction(state, hotspot.id, state.selectedItem);
    hooks.onAction(result);
  }

  /** Send Mira walking to the hotspot; she uses it the moment she arrives. */
  function walkToAndUse(hotspot) {
    state.mira.targetX = hotspot.walkTo;
    state.mira.walking = true;
    state.pendingAction = hotspot;
    hooks.onWalkStart();
    if (Math.abs(state.mira.x - hotspot.walkTo) < 4) arriveAndUse();
  }

  /** Mira has arrived: run the queued action now. */
  function arriveAndUse() {
    const hotspot = state.pendingAction;
    state.pendingAction = null;
    state.mira.walking = false;
    if (hotspot) useHotspot(hotspot);
  }

  function onMouseMove(event) {
    const point = canvasPoint(event);
    state.mouse.x = point.x;
    state.mouse.y = point.y;
    state.mouse.inside = true;
    state.hoveredHotspot = hotspotAt(state, point.x, point.y);
    input.hovered = state.hoveredHotspot;
    canvas.style.cursor = state.hoveredHotspot ? 'pointer' : 'default';
  }

  function onMouseLeave() {
    state.mouse.inside = false;
    state.hoveredHotspot = null;
    input.hovered = null;
    canvas.style.cursor = 'default';
  }

  function onClick(event) {
    ensureAudio();
    const point = canvasPoint(event);
    if (dialogueOpen(state)) {
      // A click anywhere advances the open dialogue: finish the line, then close it.
      pressDialogue(state);
      return;
    }
    const slot = slotAt(state, point.x, point.y);
    if (slot >= 0) {
      const chosen = toggleSlot(state, slot);
      playSound('click');
      hooks.onAnnounce(chosen ? `${state.inventory[slot].name} selected. Click a hotspot to use it.` : 'Put back.');
      return;
    }
    const hotspot = hotspotAt(state, point.x, point.y);
    if (hotspot) {
      input.focused = hotspotsForScene(state.scene).indexOf(hotspot);
      state.focusedHotspot = input.focused;
      playSound('click');
      walkToAndUse(hotspot);
    }
  }

  function onKeyDown(event) {
    if (event.key === 'Escape') {
      if (dialogueOpen(state)) {
        closeDialogue(state);
        event.preventDefault();
      } else if (state.selectedItem) {
        state.selectedItem = null;
        state.inventoryFocus = -1;
        event.preventDefault();
      }
      return;
    }
    if (event.key === 'Tab') {
      const hotspots = hotspotsForScene(state.scene);
      input.focused = (input.focused + (event.shiftKey ? hotspots.length - 1 : 1)) % hotspots.length;
      state.focusedHotspot = input.focused;
      state.hoveredHotspot = hotspots[input.focused];
      hooks.onAnnounce(`${hotspots[input.focused].verb}. Press Enter to use it.`);
      event.preventDefault();
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      ensureAudio();
      if (dialogueOpen(state)) {
        pressDialogue(state);
        event.preventDefault();
        return;
      }
      if (state.inventoryFocus >= 0) {
        const chosen = toggleSlot(state, state.inventoryFocus);
        playSound('click');
        hooks.onAnnounce(chosen ? `${state.inventory[state.inventoryFocus].name} selected.` : 'Put back.');
        event.preventDefault();
        return;
      }
      const hotspot = hotspotsForScene(state.scene)[input.focused];
      if (hotspot) {
        playSound('click');
        walkToAndUse(hotspot);
        event.preventDefault();
      }
      return;
    }
    if (event.key === 'i' || event.key === 'I') {
      if (state.inventory.length === 0) return;
      state.inventoryFocus = state.inventoryFocus < 0 ? 0 : -1;
      if (state.inventoryFocus >= 0) {
        hooks.onAnnounce(`Inventory. ${state.inventory[state.inventoryFocus].name}. Arrow keys to move, Enter to select.`);
      }
      event.preventDefault();
      return;
    }
    if (state.inventoryFocus >= 0 && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      const delta = event.key === 'ArrowRight' ? 1 : -1;
      state.inventoryFocus = (state.inventoryFocus + delta + state.inventory.length) % state.inventory.length;
      hooks.onAnnounce(state.inventory[state.inventoryFocus].name);
      event.preventDefault();
    }
  }

  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mouseleave', onMouseLeave);
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKeyDown);

  return { input, arriveAndUse };
}
