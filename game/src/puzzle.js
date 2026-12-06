// The puzzle chain of Gull Rock: one story, one order, each step earned by the last.
// The lamp is dry, the chest holds the oil and the prism, the tinderbox strikes the light,
// the telescope finds the ship, and only a lit, lensed lamp can save her.
// Nothing is solved by combining everything with everything: each object has one true use.

/** The inventory object an action just gave Mira, or null. */
export function applyHotspotAction(state, hotspotId, itemId) {
  const flags = state.flags;
  switch (hotspotId) {
    case 'telescope':
      return useTelescope(state);
    case 'chest':
      return useSeaChest(state, itemId);
    case 'lamp':
      return useGreatLamp(state, itemId);
    case 'tam':
      return talkToTam(state);
    case 'door':
      state.scene = 'cliffPath';
      state.mira.x = 120;
      state.mira.targetX = 120;
      state.focusedHotspot = 0;
      return { speaker: 'Mira', line: 'Rain on the rocks, wind off the sea. The ship is out there somewhere.', sound: 'door' };
    case 'doorBack':
      state.scene = 'lampRoom';
      state.mira.x = 1120;
      state.mira.targetX = 1120;
      state.focusedHotspot = 0;
      return { speaker: 'Mira', line: 'Back inside, out of the rain. The lamp room smells of oil and old storms.', sound: 'door' };
    case 'ship':
      return watchStormShip(state);
    case 'gulls':
      return { speaker: 'Mira', line: 'The gulls scream and wheel — they know a storm when they smell one. So do I.', sound: null };
    case 'lantern':
      return { speaker: 'Mira', line: 'The storm lantern by the path. Its flame is a candle next to what the great lamp must be.', sound: null };
    default:
      return { speaker: 'Mira', line: 'Nothing to do there.', sound: null };
  }
}

/** The telescope finds the ship — but only a burning lamp can answer her. */
function useTelescope(state) {
  const flags = state.flags;
  if (!flags.shipSeen) {
    flags.shipSeen = true;
    const line = flags.lampLit && flags.prismFitted
      ? 'There she is — the storm ship, sails reefed, fighting for the rocks. She can see our light now. She is turning for the harbour!'
      : 'There she is — the storm ship, sails reefed, fighting for the rocks. She is blind in this weather. She needs our light, and the lamp is still dark.';
    const result = { speaker: 'Mira', line, sound: 'telescope' };
    checkWin(state);
    return result;
  }
  if (flags.lampLit && flags.prismFitted) {
    return { speaker: 'Mira', line: 'The ship is turning for the harbour, following our beam home. Hold the light, Mira. Hold it.', sound: null };
  }
  return { speaker: 'Mira', line: 'The storm ship is still out there, still blind. The lamp has to burn before she can find us.', sound: null };
}

/** The sea-chest opens only to the brass key, and gives up the oil can and the lens-prism. */
function useSeaChest(state, itemId) {
  const flags = state.flags;
  if (flags.chestUnlocked) {
    return { speaker: 'Mira', line: 'The chest stands open and empty now — oil can and prism both in my hands. Old Tam kept his tools well.', sound: null };
  }
  if (itemId && itemId !== 'key') {
    return { speaker: 'Mira', line: 'That will not open a sea-chest. The brass key is the thing — it has opened this lock for forty years.', sound: 'rattle' };
  }
  flags.chestUnlocked = true;
  state.inventory.push({ id: 'oilCan', name: 'Oil Can' });
  state.inventory.push({ id: 'prism', name: 'Lens-Prism' });
  state.selectedItem = null;
  return {
    speaker: 'Mira',
    line: 'The brass key turns — the sea-chest sighs open. Inside: a full oil can, and the lens-prism, wrapped in sailcloth. Everything the lamp needs.',
    sound: 'unlock',
  };
}

/** The great lamp, step by step: oil it, light it, fit the prism. Each step refuses the wrong order. */
function useGreatLamp(state, itemId) {
  const flags = state.flags;
  if (itemId === 'oilCan') {
    if (flags.lampOiled) return { speaker: 'Mira', line: 'The lamp is already oiled — the wick is dark and waiting for a spark.', sound: null };
    flags.lampOiled = true;
    state.inventory = state.inventory.filter((item) => item.id !== 'oilCan');
    state.selectedItem = null;
    return { speaker: 'Mira', line: 'The wick drinks the oil. It smells of the sea and of every lamp that ever burned on this rock.', sound: 'pour' };
  }
  if (itemId === 'tinderbox') {
    if (!flags.lampOiled) {
      return { speaker: 'Mira', line: 'The wick is bone dry — a spark would die on it. It needs oil first. The sea-chest, Tam said. The oil can is in there.', sound: 'strike' };
    }
    if (flags.lampLit) return { speaker: 'Mira', line: 'The lamp already burns. Look at it — a small sun in a glass house.', sound: null };
    flags.lampLit = true;
    state.selectedItem = null;
    const result = { speaker: 'Mira', line: 'The tinderbox catches — and the great lamp wakes. Light pours out over the black water like a road.', sound: 'ignite' };
    checkWin(state);
    return result;
  }
  if (itemId === 'prism') {
    if (!flags.lampLit) {
      return { speaker: 'Mira', line: 'Not yet. A prism in a dark lamp is just glass. Light the lamp first, then the prism can throw the beam.', sound: null };
    }
    if (flags.prismFitted) return { speaker: 'Mira', line: 'The prism sits true in its cradle, and the beam reaches the horizon.', sound: null };
    flags.prismFitted = true;
    state.inventory = state.inventory.filter((item) => item.id !== 'prism');
    state.selectedItem = null;
    const result = { speaker: 'Mira', line: 'The prism slots home — and the lamp’s light sharpens into a single white road across the sea.', sound: 'chime' };
    checkWin(state);
    return result;
  }
  if (itemId) {
    return { speaker: 'Mira', line: 'That has no business with the lamp. Oil, then fire, then the prism — that is the order of it.', sound: null };
  }
  if (!flags.lampOiled) return { speaker: 'Mira', line: 'The great lamp, cold and dry. The wick has not tasted oil in weeks. Tam keeps the oil can in the sea-chest.', sound: null };
  if (!flags.lampLit) return { speaker: 'Mira', line: 'Oiled and waiting. One strike of the tinderbox and she burns.', sound: null };
  if (!flags.prismFitted) return { speaker: 'Mira', line: 'She burns — but the light spills everywhere. The lens-prism would throw it in one beam, far enough to reach the ship.', sound: null };
  return { speaker: 'Mira', line: 'The great lamp burns, lensed and true, and her beam walks the sea. Gull Rock is lit again.', sound: null };
}

/** Old Tam remembers everything Mira has done, and his lines change with it. */
function talkToTam(state) {
  const flags = state.flags;
  state.dialogue = null;
  if (!flags.metTam) {
    flags.metTam = true;
    return { speaker: 'Old Tam', line: 'So. The new keeper. Listen well, girl — the lamp is dry, the chest holds the oil and the prism, and the ship out there is running out of sea. In that order. Go on.', sound: 'talk' };
  }
  if (!flags.chestUnlocked) {
    return { speaker: 'Old Tam', line: 'The brass key, girl. It has opened that chest since before you were born. Oil can and prism, both inside. Then oil, then fire, then glass.', sound: 'talk' };
  }
  if (!flags.lampOiled) {
    return { speaker: 'Old Tam', line: 'You have the oil can now — I can smell it from here. Pour it slow, mind the wick. A drowned wick is worse than a dry one.', sound: 'talk' };
  }
  if (!flags.lampLit) {
    return { speaker: 'Old Tam', line: 'Oiled, is she? Then strike the tinderbox and stand back. First light after a long dark always makes an old man blink.', sound: 'talk' };
  }
  if (!flags.prismFitted) {
    return { speaker: 'Old Tam', line: 'She burns! Now the prism, girl — set it in the cradle and the light will reach the ship instead of warming the gulls.', sound: 'talk' };
  }
  if (!flags.shipSeen) {
    return { speaker: 'Old Tam', line: 'Lamp lit, prism true. Now look through the telescope and tell me where she is. A light no one sees is only a candle.', sound: 'talk' };
  }
  return { speaker: 'Old Tam', line: 'You did it, keeper. Lamp, lens, and a ship turning home. Gull Rock has a light again — and so, I think, do you.', sound: 'talk' };
}

/** The ship, seen from the cliff path, counts the same as through the telescope. */
function watchStormShip(state) {
  const flags = state.flags;
  if (!flags.shipSeen) {
    flags.shipSeen = true;
    const result = {
      speaker: 'Mira',
      line: flags.lampLit && flags.prismFitted
        ? 'There — between the waves. The storm ship, and she is turning toward our light. She sees us!'
        : 'There — between the waves. The storm ship, sails reefed, blind in the storm. She will never find the harbour while our lamp is dark.',
      sound: 'telescope',
    };
    checkWin(state);
    return result;
  }
  return { speaker: 'Mira', line: 'The storm ship rides the swell, following our beam like a road home.', sound: null };
}

/** The win: a lit lamp, a fitted prism, and a ship that has seen the light. */
export function checkWin(state) {
  const flags = state.flags;
  if (!flags.won && flags.lampLit && flags.prismFitted && flags.shipSeen) {
    flags.won = true;
    state.winShownAt = state.time;
  }
}
