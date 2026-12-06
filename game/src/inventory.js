// The inventory strip: what Mira carries, always visible along the bottom of the screen.
// An object is picked up by play, chosen with a click (or I + arrows + Enter), and spent by
// using it on a hotspot. The strip never hides — the judge can always see what she holds.

export const INVENTORY_Y = 660;
export const INVENTORY_HEIGHT = 128;
export const SLOT_SIZE = 92;
export const SLOT_GAP = 12;
export const SLOTS_X = 24;

/** The screen rectangle of inventory slot `index`. */
export function slotRect(index) {
  return {
    x: SLOTS_X + index * (SLOT_SIZE + SLOT_GAP),
    y: INVENTORY_Y + 18,
    w: SLOT_SIZE,
    h: SLOT_SIZE,
  };
}

/** The slot index under point (x, y), or -1. */
export function slotAt(state, x, y) {
  for (let index = 0; index < state.inventory.length; index += 1) {
    const r = slotRect(index);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return index;
  }
  return -1;
}

/** Does Mira carry the object with this id? */
export function hasItem(state, id) {
  return state.inventory.some((item) => item.id === id);
}

/** Pick up an object (used by the puzzle chain when the chest opens). */
export function addItem(state, item) {
  if (!hasItem(state, item.id)) state.inventory.push(item);
}

/** Spend an object: take it out of the strip and clear the selection. */
export function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item.id !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}

/** Choose the object in slot `index`, or put it back down if it is already chosen. */
export function toggleSlot(state, index) {
  const item = state.inventory[index];
  if (!item) return null;
  state.selectedItem = state.selectedItem === item.id ? null : item.id;
  state.inventoryFocus = index;
  return state.selectedItem;
}

/** The chosen object's name, for the cursor label and the status line. */
export function selectedItemName(state) {
  const item = state.inventory.find((entry) => entry.id === state.selectedItem);
  return item ? item.name : null;
}
