// puzzles.js — what every hotspot does: the story's state machine.
// The chain is the story's own order — oil, glass, fire, aim — and every
// wrong turn is answered with the reason, never with silence.

import { ITEMS, hasItem, giveItem, takeItem, wrenCables } from './state.js';
import {
  HARBOUR_LINES, COTTAGE_LINES, CELLAR_LINES, LAMP_LINES,
  TEA_LINES, tamTopic,
} from './story.js';

const M = (text) => ({ who: 'MIRA', text });
const T = (text) => ({ who: 'OLD TAM', text });

function wrongItem(eng) {
  const s = eng.state;
  eng.say([M(`No. The ${ITEMS[s.selected].name.toLowerCase()} won't serve here.`)]);
  eng.clearSelected();
}

// ------------------------------------------------------------------ Old Tam
function tamChoices(eng) {
  const s = eng.state;
  const again = () => eng.talk([], tamChoices(eng));
  const opts = [
    { text: 'The lamp — and the order of its lighting', run: () => topic(eng, 'lamp', again) },
    { text: 'Your sea-chest', run: () => topic(eng, 'chest', again) },
    { text: 'The tide cellar', run: () => topic(eng, 'cellar', again) },
  ];
  if (s.tam.lamp || s.tam.tea) {
    opts.push({ text: 'The night you fell', run: () => topic(eng, 'accident', again) });
  }
  opts.push({ text: 'A cup of tea, Tam?', run: () => topic(eng, 'tea', again) });
  opts.push({
    text: "I'd best be going",
    run: () => eng.say([T('Go careful, keeper. Oil, glass, fire, aim — and mind the seventh step.')]),
  });
  return opts;
}

function topic(eng, name, again) {
  const s = eng.state;
  if (name === 'tea' && s.kettleHot && !s.tam.tea) { giveTea(eng, again); return; }
  if (name === 'tea' && s.tam.tea) { eng.say(TEA_LINES.after, again); return; }
  eng.say(tamTopic(s, name), again);
}

function giveTea(eng, again) {
  const s = eng.state;
  s.tam.tea = true;
  takeItem(s, 'kettle');
  giveItem(s, 'trimmer');
  eng.sfx('chime');
  eng.say(TEA_LINES.give, again);
}

function talkToTam(eng) {
  const s = eng.state;
  if (s.selected === 'whistle') {
    s.tam.whistle = true;
    eng.clearSelected();
    eng.sfx('chime');
    eng.talk(COTTAGE_LINES.greetingWhistle, tamChoices(eng));
    return;
  }
  if (s.selected === 'kettle' && s.kettleHot && !s.tam.tea) {
    eng.clearSelected();
    giveTea(eng, () => eng.talk([], tamChoices(eng)));
    return;
  }
  if (s.selected) { wrongItem(eng); return; }
  if (!s.tam.greeted) {
    s.tam.greeted = true;
    const first = hasItem(s, 'whistle')
      ? [COTTAGE_LINES.greeting[0], M('(Show him the whistle, Mira — let him see whose hands these are.)')]
      : COTTAGE_LINES.greeting;
    eng.talk(first, tamChoices(eng));
    return;
  }
  eng.talk([T('Well, keeper? The night isn\'t getting younger, and neither is the Wren.')], tamChoices(eng));
}

// ------------------------------------------------------------- scene entries
export function onEnterScene(eng, sceneId) {
  const s = eng.state;
  if (sceneId === 'cottage' && !s.tam.met) {
    s.tam.met = true;
    s.doorKnocks += 1;
    eng.sfx('knock');
    eng.say(COTTAGE_LINES.knockFirst);
    return;
  }
  if (sceneId === 'cellar' && !s.cellarSeen) {
    s.cellarSeen = true;
    eng.say(CELLAR_LINES.enter);
    return;
  }
  if (sceneId === 'lamp' && !s.lampSeen) {
    s.lampSeen = true;
    eng.say(LAMP_LINES.enter);
  }
}

// ------------------------------------------------------------------- actions
export function act(eng, sceneId, id) {
  const s = eng.state;
  const key = `${sceneId}:${id}`;

  switch (key) {
    // ------------------------------------------------------------ harbour
    case 'harbour:mailbox':
      if (!hasItem(s, 'whistle')) {
        giveItem(s, 'whistle');
        eng.sfx('clunk');
        eng.say(HARBOUR_LINES.mailboxFirst);
      } else eng.say(HARBOUR_LINES.mailboxAgain);
      break;
    case 'harbour:bell':
      eng.sfx('bell');
      eng.say(HARBOUR_LINES.bell);
      break;
    case 'harbour:pump':
      if (hasItem(s, 'kettle') && !s.kettleFilled) {
        s.kettleFilled = true;
        eng.sfx('splash');
        eng.say(HARBOUR_LINES.pumpFill);
      } else if (hasItem(s, 'kettle') && s.kettleHot) {
        eng.say([M('The kettle\'s brewed and given. The pump can rest.')]);
      } else eng.say(HARBOUR_LINES.pumpDry);
      break;
    case 'harbour:rocks':
      s.rocksSeen = (s.rocksSeen || 0) + 1;
      eng.say(s.rocksSeen % 2 ? HARBOUR_LINES.rocks : HARBOUR_LINES.gulls);
      break;
    case 'harbour:telescope':
      eng.openOverlay('telescope');
      eng.say(wrenCables(s) > 4 ? HARBOUR_LINES.telescopeFar : HARBOUR_LINES.telescopeNear);
      break;
    case 'harbour:path':
      eng.goto('cottage');
      break;

    // ------------------------------------------------------------ cottage
    case 'cottage:door':
      eng.goto('harbour');
      break;
    case 'cottage:stair':
      eng.goto('lamp');
      break;
    case 'cottage:lantern':
      eng.say(COTTAGE_LINES.lantern);
      break;
    case 'cottage:tam':
      talkToTam(eng);
      break;
    case 'cottage:kettle':
      giveItem(s, 'kettle');
      eng.sfx('clunk');
      eng.say(COTTAGE_LINES.kettleTake);
      break;
    case 'cottage:stove':
      if (hasItem(s, 'kettle') && s.kettleFilled && !s.kettleHot) {
        s.kettleHot = true;
        eng.sfx('flame');
        eng.say([...COTTAGE_LINES.stoveOn, ...COTTAGE_LINES.teaReady]);
      } else if (s.kettleHot || s.tam.tea) {
        eng.say([M('The stove ticks and cools. Its work tonight is done.')]);
      } else if (hasItem(s, 'kettle')) {
        eng.say([M('An empty kettle on a hot stove sings nothing. The harbour pump first.')]);
      } else eng.say(COTTAGE_LINES.stoveCold);
      break;
    case 'cottage:chest':
      if (s.chestOpen) {
        eng.say([M('Empty but for cedar and memory. The night has what it needs from here.')]);
      } else if (!s.tam.chest) {
        eng.say([
          T('Hands off a man\'s sea-chest till he\'s said you may, girl. Ask me straight.'),
          M('(Ask Tam about the chest. Keepers ask; thieves rattle.)'),
        ]);
      } else {
        eng.sfx('creak');
        eng.openOverlay('chest');
        eng.say([M('Four brass drums. "The year she first shone," he said. The bell told me: turn the drums to the year.')]);
      }
      break;
    case 'cottage:doormat':
      if (hasItem(s, 'smallkey')) {
        eng.say([M('Nothing else under there but forty years of dust and one good secret, already told.')]);
      } else if (s.tam.mat) {
        giveItem(s, 'smallkey');
        eng.sfx('clunk');
        eng.say(COTTAGE_LINES.matOpen);
      } else eng.say(COTTAGE_LINES.matShut);
      break;
    case 'cottage:trapdoor':
      if (!s.cellarUnlocked) {
        if (hasItem(s, 'ironkey')) {
          s.cellarUnlocked = true;
          eng.sfx('clunk');
          eng.say(COTTAGE_LINES.trapdoorOpen);
        } else eng.say(COTTAGE_LINES.trapdoorShut);
      } else eng.goto('cellar');
      break;

    // ------------------------------------------------------------- cellar
    case 'cellar:ladder':
      eng.goto('cottage');
      break;
    case 'cellar:hook':
      giveItem(s, 'hook');
      eng.sfx('clunk');
      eng.say(CELLAR_LINES.hookTake);
      break;
    case 'cellar:cask':
      if (s.caskTaken) eng.say(CELLAR_LINES.water);
      else if (hasItem(s, 'hook')) {
        s.caskTaken = true;
        giveItem(s, 'oilcask');
        eng.sfx('splash');
        eng.say(CELLAR_LINES.caskHook);
      } else eng.say(CELLAR_LINES.caskFar);
      break;
    case 'cellar:locker':
      if (s.lockerOpen) {
        eng.say([M('Empty shelves and the smell of camphor. The locker has given up its night.')]);
      } else if (hasItem(s, 'smallkey')) {
        s.lockerOpen = true;
        giveItem(s, 'tinderbox');
        giveItem(s, 'crank');
        eng.sfx('clunk');
        eng.say(CELLAR_LINES.lockerOpen);
      } else eng.say(CELLAR_LINES.lockerShut);
      break;
    case 'cellar:barrels':
      eng.say(CELLAR_LINES.barrels);
      break;
    case 'cellar:water':
      eng.say(CELLAR_LINES.water);
      break;

    // ---------------------------------------------------------- lamp room
    case 'lamp:stairdown':
      eng.goto('cottage');
      break;
    case 'lamp:logbook':
      eng.say(LAMP_LINES.logbook);
      break;
    case 'lamp:window':
      eng.say(wrenCables(s) > 4 ? LAMP_LINES.windowFar : LAMP_LINES.windowNear);
      break;
    case 'lamp:lamp':
      lampAct(eng);
      break;

    default:
      if (s.selected) wrongItem(eng);
      break;
  }
}

function lampAct(eng) {
  const s = eng.state;
  const item = s.selected;
  const use = (wanted) => item === wanted || (!item && hasItem(s, wanted));

  if (s.lampStage === 0) {
    if (use('oilcask')) {
      takeItem(s, 'oilcask');
      s.lampStage = 1;
      eng.sfx('pour');
      eng.say(LAMP_LINES.pourOil);
    } else if (item === 'cloth') eng.say(LAMP_LINES.polishEarly);
    else if (item) wrongItem(eng);
    else eng.say(LAMP_LINES.lampDry);
    return;
  }
  if (s.lampStage === 1) {
    if (use('cloth')) {
      s.lampStage = 2;
      eng.sfx('chime');
      eng.say(LAMP_LINES.polish);
    } else if (item === 'tinderbox' || item === 'crank') eng.say(LAMP_LINES.lightEarly);
    else if (item) wrongItem(eng);
    else eng.say([M('Oiled and thirsty for a shine. The lens is filmed with salt — it wants the cloth before any flame.')]);
    return;
  }
  if (s.lampStage === 2) {
    if (use('tinderbox')) {
      s.lampStage = 3;
      eng.sfx('flame');
      eng.say(hasItem(s, 'trimmer') ? LAMP_LINES.lightTrimmed : LAMP_LINES.light);
    } else if (item === 'crank') eng.say(LAMP_LINES.aimEarly);
    else if (item) wrongItem(eng);
    else eng.say([M('Clean glass, full oil, no flame. The tinderbox, Mira — strike her alight.')]);
    return;
  }
  if (s.lampStage === 3) {
    if (use('crank')) {
      s.lampStage = 4;
      eng.sfx('horn');
      eng.say([...LAMP_LINES.aim, ...LAMP_LINES.win], () => eng.win());
    } else if (item) wrongItem(eng);
    else eng.say([M('She burns! Now aim her — the crank, before the Wren passes the point of turning.')]);
    return;
  }
  eng.say([M('She burns, and the whole strait can see her. All well.')]);
}

// ------------------------------------------------------- the chest's drums
export function chestDrumClick(eng, index) {
  const s = eng.state;
  s.chestDrums[index] = (s.chestDrums[index] + 1) % 10;
  eng.sfx('tick');
  if (s.chestDrums.join('') === '1863') {
    s.chestOpen = true;
    eng.closeOverlay();
    eng.sfx('clunk');
    giveItem(s, 'cloth');
    giveItem(s, 'ironkey');
    eng.say([
      M('One-eight-six-three — the drums fall like teeth into place.'),
      M('The lens cloth, soft as a sail\'s hem. And the cellar key, cold as the sea. Tam, you kept the whole night in one box.'),
    ]);
  }
}
