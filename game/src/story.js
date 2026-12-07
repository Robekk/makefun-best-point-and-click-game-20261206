// story.js — every word the night has to say: Mira's thoughts, the keeper's
// log, and Old Tam, who remembers everything you have done and says so.
// Lines are chosen by the state of the story, never at random for long.

const M = (text) => ({ who: 'MIRA', text });
const T = (text) => ({ who: 'OLD TAM', text });
const N = (text) => ({ who: '', text });

// ---------------------------------------------------------------- the harbour
export const HARBOUR_LINES = {
  intro: [
    N('Dusk, and the wind already worrying the harbour like a dog with a rope.'),
    M('There she is. The Wren, out past the strait, running for home in the dark.'),
    M('And the light is out. Grandfather, if you can see me — I know. I\'m going.'),
  ],
  mailboxFirst: [
    M('The keeper\'s box. The post boat leaves the mail, and the keeper leaves word.'),
    M('What\'s this — Grandfather\'s whistle! Still on its cord. He must have left it for whoever came.'),
    N('Mira takes the keeper\'s whistle.'),
  ],
  mailboxAgain: [
    M('Empty now. Whatever the night needs from me, it isn\'t in the post.'),
  ],
  bell: [
    M('"In the year she first shone, 1863, this bell was hung to call the keepers to the light."'),
    M('Eighteen sixty-three. Grandfather made me learn it with my letters.'),
  ],
  pumpDry: [
    M('The harbour pump. It draws sweet water, even this close to the sea.'),
  ],
  pumpFill: [
    M('Full and heavy. Mind it doesn\'t scald the night out of me on the path.'),
    N('The kettle is full of pump water.'),
  ],
  rocks: [
    M('Gull Rock. Pretty in a painting. A ship\'s nightmare in the flesh.'),
  ],
  gulls: [
    M('Even the gulls have gone quiet. They know the smell of this wind.'),
  ],
  telescopeFar: [
    M('There — the Wren. Nine cables out and the sea already standing up in her road.'),
  ],
  telescopeNear: [
    M('Closer. Far too close for a dark rock. Hurry, Mira.'),
  ],
  pathFirst: [
    M('Up the cliff path, then. Tam first — the lamp keeps his order, not mine.'),
  ],
};

// ---------------------------------------------------------------- the cottage
export const COTTAGE_LINES = {
  knockFirst: [
    N('Mira knocks. Once. Twice. The cottage stays shut as a clam.'),
    T('Who knocks, on a night the sea is standing up?'),
    M('It\'s Mira, Tam! Keeper\'s blood, and the light is OUT —'),
    T('...Keeper\'s blood, is it. Come in, then, before you freeze to my step.'),
  ],
  knockAgain: [
    T('Knock again all you like, girl, the door\'s the same door. Come in out of it.'),
  ],
  greeting: [
    T('So. The light\'s out, the Wren\'s out, and Tam\'s out of his chair. Sit the night straight for me, girl.'),
  ],
  greetingWhistle: [
    T('That whistle on your cord. Your grandfather\'s. He\'d have left it where the right hands would find it.'),
    T('Then you\'re keeper tonight, Mira. Ask me straight and I\'ll answer straight.'),
  ],
  stoveCold: [
    M('The stove\'s down to embers, but embers are a promise. A kettle would sing on that.'),
  ],
  stoveOn: [
    M('On it goes. Tam takes his tea strong enough to stand a spoon in.'),
    N('The kettle begins to mutter on the stove.'),
  ],
  kettleTake: [
    M('Tam\'s kettle. Forty years of tea in its seams.'),
  ],
  teaReady: [
    M('That\'s the song. Tea, Tam — coming.'),
  ],
  matShut: [
    M('A worn mat. "Mind the mat," the keepers say, and never say why.'),
  ],
  matOpen: [
    M('Under the mat — a small brass key! So that\'s the keepers\' secret. Half the harbour walks on it daily.'),
    N('Mira takes the small brass key.'),
  ],
  lantern: [
    M('The storm lantern. When I take the cellar stair, its light comes with me — that\'s the rule of the house.'),
  ],
  trapdoorShut: [
    M('The tide-cellar door. Locked, and iron-cold. The key for this hangs in Grandfather\'s chest — everything in this house hangs on something else.'),
  ],
  trapdoorOpen: [
    M('The cellar key turns like it was oiled yesterday. Tam keeps his locks the way he keeps his grudges — working.'),
    N('The tide cellar stands open.'),
  ],
  stairUp: [
    M('Up to the lamp, then. Mind the seventh step — everyone minds the seventh step, once.'),
  ],
};

// Tam's topics. Each is a function of what he already remembers, so a second
// asking is never the same conversation as the first.
export function tamTopic(state, topic) {
  const tam = state.tam;
  switch (topic) {
    case 'lamp':
      tam.lamp = true;
      return [
        T('The order of the lighting, girl, same as your grandfather taught me when my hands were steadier than my head.'),
        T('Oil first — a dry wick drinks nothing but smoke. Then glass — polish her clean, she sees for all of us. Then fire.'),
        T('And the crank to aim her, last of all. Oil, glass, fire, aim. In that order, or argue with the dark.'),
      ];
    case 'chest':
      tam.chest = true;
      return tam.whistle
        ? [
            T('My sea-chest? Everything I couldn\'t bear to drown is in it. The lens cloth. The cellar key.'),
            T('Its lock is four brass drums, and the word they want is the year she first shone. You\'ve read the bell, keeper — you tell me.'),
          ]
        : [
            T('My chest is my chest, girl. Show me you\'re keeper-kin and not storm-curious, and maybe we talk about what sleeps in it.'),
            M('(The whistle. Grandfather\'s whistle would tell him what I am.)'),
          ];
    case 'cellar':
      tam.cellar = true;
      if (!tam.mat) {
        tam.mat = true;
        return [
          T('The tide cellar? Oil went down there after — after my fall. High shelf flooded, low shelf drowned, and the cask floats free some nights.'),
          T('You\'ll want the boat hook for the cask, and the little locker holds the tinderbox and the crank. Its key? Mind the mat, girl. Mind the mat.'),
        ];
      }
      return [
        T('Cellar\'s as I left it: wet, dark, and honest. Hook for the cask, small key for the locker. Mind the mat.'),
      ];
    case 'accident':
      tam.accident = true;
      return [
        T('The night I fell? Seventh step of the lamp stair, a gale like this one\'s grandfather, and my leg under me like a snapped oar.'),
        T('I lay there watching the light burn on without me, and I swore the rock would never trust one pair of legs again.'),
        T('So light it with two, girl. Yours, and mine by memory. That\'s the whole of my sermon.'),
      ];
    case 'tea':
      if (state.kettleHot && !tam.tea) return null; // handled as its own scene
      return [
        T('Tea? A man could think with tea. Kettle\'s by the stove, pump\'s by the harbour, and my patience is by the door — going out of it.'),
      ];
    default:
      return [T('Ask me straight, girl.')];
  }
}

export const TEA_LINES = {
  give: [
    M('Tea, Tam. Strong enough to stand a spoon in.'),
    T('...You remembered. Forty years, and the girl remembers how Tam takes his tea.'),
    T('Take my wick trimmer, then. A trimmed wick burns tall and clean — the Wren\'ll see a flame like a church window.'),
    N('Old Tam gives Mira the wick trimmer, and something in the room settles.'),
  ],
  after: [
    T('Best tea since your grandmother\'s. Now go and be a lighthouse, girl.'),
  ],
};

// ---------------------------------------------------------------- the cellar
export const CELLAR_LINES = {
  enter: [
    N('The tide cellar: black water, blacker stone, and the lantern making a small brave country of light.'),
    M('Easy, Mira. Everything down here floats, drifts, or waits.'),
  ],
  hookTake: [
    M('The boat hook. Ash and brass, older than the light and twice as patient.'),
    N('Mira takes the boat hook.'),
  ],
  caskFar: [
    M('There\'s the oil cask, riding the flood at the far wall. Too far for hands — the tide keeps what it catches.'),
  ],
  caskHook: [
    M('Hook under the rope... easy... easy... GOT you.'),
    N('The cask bumps home across the black water. Mira takes the lamp oil.'),
    M('Enough oil for one bright night. That\'s all the night asks.'),
  ],
  lockerShut: [
    M('The drowned locker. A small brass lock, green as a drowned bell. It wants a small, patient key.'),
  ],
  lockerOpen: [
    M('The little key turns like it was waiting for me by name.'),
    M('Tinderbox — dry! And the lens crank, oiled in its rag. Tam, you old fox, you kept the whole night in one box.'),
    N('Mira takes the tinderbox and the lens crank.'),
  ],
  barrels: [
    M('Barrels of salt, barrels of rope, barrels of winters nobody wrote down.'),
  ],
  water: [
    M('The tide\'s in the cellar and rising with the storm. Whatever I\'m doing down here, do it like a keeper: once, and right.'),
  ],
};

// ---------------------------------------------------------------- the lamp room
export const LAMP_LINES = {
  enter: [
    N('The lamp room. The great lens stands hooded and dark, and under it the whole strait, waiting.'),
    M('Oil, glass, fire, aim. Tam\'s order. Grandfather\'s order. Mine now.'),
  ],
  logbook: [
    M('The keeper\'s log. Last entry in Grandfather\'s hand: "Lamp trimmed. Wren expected. All well."'),
    M('He wrote "all well" before the fact, the old gambler. I\'ll write it after.'),
  ],
  windowFar: [
    M('The Wren\'s light out there, swinging in the sea. She\'s trusting this rock to shine. It will.'),
  ],
  windowNear: [
    M('Close. Close enough to see her rail. Light, Mira. LIGHT.'),
  ],
  lampDry: [
    M('The lamp, dry as a sermon. It wants oil before anything — Tam\'s order, and the wick agrees.'),
  ],
  pourOil: [
    M('In it goes, every drop. Drink deep, old girl.'),
    N('The lamp is oiled. The wick stands dark and ready.'),
  ],
  polishEarly: [
    M('Polish a dry lamp? Glass second, oil first. Tam would rap my knuckles from downstairs.'),
  ],
  polish: [
    M('Round and round, the way Grandfather taught me: small circles, no hurry, no scratches.'),
    N('The lens clears like a held breath let go.'),
  ],
  lightEarly: [
    M('Strike a light now and I\'ll burn soot, not oil. Oil, glass, fire — in the order, Mira.'),
  ],
  light: [
    M('Flint... steel... char-cloth catches — blow soft — THERE.'),
    N('The flame stands up in the lamp like a guest who was expected.'),
  ],
  lightTrimmed: [
    M('Tam\'s trimmer first — a clean edge to the wick. Then flint, steel, and breath.'),
    N('The flame stands tall and clean, a church window of a flame.'),
  ],
  aimEarly: [
    M('Aim a dark lamp and I\'m pointing darkness at the sea. Fire first, then the crank.'),
  ],
  aim: [
    M('The crank turns — stiff — then sweet. Lens swinging... bearing... THERE. Hold her there.'),
    N('THE LIGHT GOES OUT ACROSS THE WATER.'),
  ],
  win: [
    N('Far below, the Wren\'s horn sounds — once, twice — and her light swings, grateful, for the harbour mouth.'),
    M('All well, Grandfather. I\'m writing it after, like I promised. ALL WELL.'),
  ],
};

// ------------------------------------------------------------- ends of night
export const LOSE_LINES = [
  N('The last gust goes out of the night like a candle pinched.'),
  N('On the reef below Gull Rock, the Wren\'s light swings once — twice — and is gone from the water.'),
  M('No. No — I was so close. Tam... I\'m sorry. I\'m so —'),
  N('The storm keeps the rest of the sentence. Some nights are lost. This one is. Light it better, next time.'),
];

export function winLine(state) {
  if (state.tam.tea) {
    return 'And in the cottage below, Old Tam takes his tea by the light of a lamp he thought he would never see lit again.';
  }
  return 'And in the cottage below, an old keeper sleeps at last, in a house with its light on.';
}
