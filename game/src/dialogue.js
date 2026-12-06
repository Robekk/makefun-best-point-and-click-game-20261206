// Dialogue: one box, one line at a time, spoken by whoever is talking.
// Old Tam's memory lives in puzzle.js — his lines change with what Mira has done —
// so this file only owns the box itself: opening it, typing the line out fast, and closing it.

export const DIALOGUE_BOX = { x: 140, y: 492, w: 780, h: 138 };

/** Open the dialogue box with a line from `speaker`. A new line replaces the old one. */
export function openDialogue(state, speaker, line) {
  state.dialogue = { speaker, line, shown: 0, done: false };
}

/** Close the dialogue box. */
export function closeDialogue(state) {
  state.dialogue = null;
}

/** Is a dialogue line on screen right now? */
export function dialogueOpen(state) {
  return state.dialogue !== null;
}

/**
 * Advance the typewriter by `dt` seconds. Lines type out quickly (about 90 characters a
 * second) and never leave the player waiting: a click while typing finishes the line at once.
 */
export function advanceDialogue(state, dt) {
  const dialogue = state.dialogue;
  if (!dialogue || dialogue.done) return;
  dialogue.shown = Math.min(dialogue.line.length, dialogue.shown + dt * 90);
  if (dialogue.shown >= dialogue.line.length) dialogue.done = true;
}

/**
 * A click (or Enter) on an open dialogue box: finish the line if it is still typing,
 * otherwise close the box.
 */
export function pressDialogue(state) {
  const dialogue = state.dialogue;
  if (!dialogue) return false;
  if (!dialogue.done) {
    dialogue.shown = dialogue.line.length;
    dialogue.done = true;
    return true;
  }
  closeDialogue(state);
  return true;
}

/** The part of the line typed out so far. */
export function visibleDialogueText(state) {
  if (!state.dialogue) return '';
  return state.dialogue.line.slice(0, Math.floor(state.dialogue.shown));
}
