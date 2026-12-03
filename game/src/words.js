// The word list: every word the drought can dry out, with the clue that gives it back.
// Each entry is { w, clue }. Words are plain common English, 4 to 9 letters, each with at
// least two consonants (the bones the player sees) and at least one vowel (the part that
// dried up). The world buckets them by length at boot, so a run draws longer words as the
// levels rise. Clues are short and fair: they name the thing, they never spell it.
export const WORDS = [
  // 4 letters
  { w: 'BOOK', clue: 'Pages you read' },
  { w: 'RAIN', clue: 'It falls from clouds' },
  { w: 'MOON', clue: 'It lights the night' },
  { w: 'STAR', clue: 'It twinkles above' },
  { w: 'FISH', clue: 'It swims' },
  { w: 'BIRD', clue: 'It has wings and sings' },
  { w: 'CAKE', clue: 'Birthday treat with candles' },
  { w: 'MILK', clue: 'White drink from a cow' },
  { w: 'FIRE', clue: 'It burns and gives heat' },
  { w: 'WIND', clue: 'You feel it but cannot see it' },
  { w: 'SNOW', clue: 'White winter blanket' },
  { w: 'SAND', clue: 'It covers the beach' },
  { w: 'DOOR', clue: 'You open it to enter' },
  { w: 'LION', clue: 'King of the jungle' },
  { w: 'FROG', clue: 'It hops and croaks' },
  { w: 'BEAR', clue: 'It hibernates in winter' },
  { w: 'WOLF', clue: 'It howls at the moon' },
  { w: 'SHIP', clue: 'It sails the sea' },
  { w: 'KITE', clue: 'It flies on a string' },
  { w: 'LAMP', clue: 'It lights a dark room' },
  // 5 letters
  { w: 'APPLE', clue: 'Keeps the doctor away' },
  { w: 'BREAD', clue: 'Baked from flour' },
  { w: 'CLOUD', clue: 'It floats in the sky' },
  { w: 'DANCE', clue: 'Move to the music' },
  { w: 'EAGLE', clue: 'Bird of prey with sharp eyes' },
  { w: 'FLAME', clue: 'The tongue of a fire' },
  { w: 'GLASS', clue: 'You drink from it' },
  { w: 'HEART', clue: 'It beats in your chest' },
  { w: 'IVORY', clue: 'White, from an elephant tusk' },
  { w: 'JUICE', clue: 'Squeezed from fruit' },
  { w: 'KNIFE', clue: 'It cuts' },
  { w: 'LEMON', clue: 'Sour yellow fruit' },
  { w: 'MAGIC', clue: 'Tricks and spells' },
  { w: 'NIGHT', clue: 'When stars come out' },
  { w: 'OCEAN', clue: 'Vast salty water' },
  { w: 'PIANO', clue: 'It has 88 keys' },
  { w: 'QUEEN', clue: 'She wears a crown' },
  { w: 'RIVER', clue: 'It flows to the sea' },
  { w: 'SNAKE', clue: 'It slithers and hisses' },
  { w: 'TIGER', clue: 'Striped big cat' },
  { w: 'UNCLE', clue: 'Your parent brother' },
  { w: 'VIVID', clue: 'Bright and clear' },
  { w: 'WHEAT', clue: 'It is milled into flour' },
  { w: 'YOUTH', clue: 'The early years of life' },
  { w: 'ZEBRA', clue: 'Striped horse' },
  // 6 letters
  { w: 'BANANA', clue: 'Yellow curved fruit' },
  { w: 'CAMERA', clue: 'It takes photos' },
  { w: 'DOCTOR', clue: 'He heals the sick' },
  { w: 'ENGINE', clue: 'It powers a car' },
  { w: 'FOREST', clue: 'Many trees together' },
  { w: 'GUITAR', clue: 'Six strings, strummed' },
  { w: 'HARBOR', clue: 'Where ships dock' },
  { w: 'ISLAND', clue: 'Land in the sea' },
  { w: 'JUNGLE', clue: 'Dense tropical forest' },
  { w: 'KITTEN', clue: 'A baby cat' },
  { w: 'LADDER', clue: 'You climb it' },
  { w: 'MARKET', clue: 'Stalls selling goods' },
  { w: 'NEEDLE', clue: 'It sews' },
  { w: 'ORANGE', clue: 'Citrus fruit and a colour' },
  { w: 'PENCIL', clue: 'You write with it' },
  { w: 'ROCKET', clue: 'It blasts into space' },
  { w: 'SADDLE', clue: 'You sit on it to ride' },
  { w: 'TEMPLE', clue: 'A place of worship' },
  { w: 'UNIQUE', clue: 'One of a kind' },
  { w: 'VALLEY', clue: 'Low land between hills' },
  { w: 'WINDOW', clue: 'Glass you look through' },
  { w: 'YELLOW', clue: 'The colour of the sun' },
  { w: 'ZIPPER', clue: 'It closes a jacket' },
  { w: 'BRIDGE', clue: 'It spans a river' },
  { w: 'CASTLE', clue: 'A king lives here' },
  // 7 letters
  { w: 'BALLOON', clue: 'It floats at a party' },
  { w: 'CAPTAIN', clue: 'He commands the ship' },
  { w: 'DIAMOND', clue: 'Hardest gem, it sparkles' },
  { w: 'FREEDOM', clue: 'Liberty' },
  { w: 'GIRAFFE', clue: 'Long-necked spotted animal' },
  { w: 'HOLIDAY', clue: 'A day off work' },
  { w: 'ICEBERG', clue: 'Frozen mountain in the sea' },
  { w: 'JOURNEY', clue: 'A long trip' },
  { w: 'KITCHEN', clue: 'Where meals are cooked' },
  { w: 'LANTERN', clue: 'A portable light' },
  { w: 'MYSTERY', clue: 'Something unexplained' },
  { w: 'OCTOPUS', clue: 'Eight arms in the sea' },
  { w: 'PENGUIN', clue: 'Flightless bird of the south' },
  { w: 'RAINBOW', clue: 'Colours after rain' },
  { w: 'SUNRISE', clue: 'Dawn breaks' },
  { w: 'THUNDER', clue: 'Loud crash after lightning' },
  { w: 'UNICORN', clue: 'A horse with one horn' },
  { w: 'VOLCANO', clue: 'It erupts with lava' },
  { w: 'WHISPER', clue: 'Speak very softly' },
  { w: 'YOGHURT', clue: 'Cultured milk snack' },
  // 8 letters
  { w: 'AIRPLANE', clue: 'It flies through the sky' },
  { w: 'BACKPACK', clue: 'You carry it on your back' },
  { w: 'BIRTHDAY', clue: 'Cake and candles day' },
  { w: 'CALENDAR', clue: 'It marks the days' },
  { w: 'DINOSAUR', clue: 'Ancient giant reptile' },
  { w: 'FIREWORK', clue: 'It lights up the night sky' },
  { w: 'GUARDIAN', clue: 'One who protects' },
  { w: 'HOSPITAL', clue: 'Where the sick are treated' },
  { w: 'KANGAROO', clue: 'It hops with a pouch' },
  { w: 'KEYBOARD', clue: 'You type on it' },
  { w: 'MOUNTAIN', clue: 'A very high hill' },
  { w: 'NOTEBOOK', clue: 'You write notes in it' },
  { w: 'RAINCOAT', clue: 'It keeps you dry' },
  { w: 'SANDWICH', clue: 'Bread with filling' },
  { w: 'TREASURE', clue: 'Buried gold and jewels' },
  { w: 'WILDLIFE', clue: 'Animals in nature' },
  // 9 letters
  { w: 'ADVENTURE', clue: 'An exciting journey' },
  { w: 'BLUEBERRY', clue: 'Small blue fruit' },
  { w: 'CHOCOLATE', clue: 'Sweet brown treat' },
  { w: 'CROCODILE', clue: 'Armoured river reptile' },
  { w: 'HAPPINESS', clue: 'A joyful feeling' },
  { w: 'MOONLIGHT', clue: 'The moon soft glow' },
  { w: 'PINEAPPLE', clue: 'Spiky tropical fruit' },
  { w: 'SCARECROW', clue: 'It guards the crops' },
  { w: 'SUNFLOWER', clue: 'It turns to face the sun' },
  { w: 'WATERFALL', clue: 'Water plunging down a cliff' },
  { w: 'BUTTERFLY', clue: 'A caterpillar grown up' },
  { w: 'TELESCOPE', clue: 'It brings stars closer' },
];

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

/** True when the character is a vowel (the part of a word the drought takes). */
export function isVowel(ch) {
  return VOWELS.has(ch);
}

/**
 * The skeleton of a word: its consonants in place, its vowels as blanks. A
 * skeleton only counts when it still shows at least two consonants, so a word
 * never dries out to nothing.
 */
export function skeletonOf(word) {
  return [...word].map((ch) => (isVowel(ch) ? '' : ch));
}

/** The positions of a word's vowels, left to right: what a hint reveals. */
export function vowelSlots(word) {
  const slots = [];
  for (let i = 0; i < word.length; i += 1) {
    if (isVowel(word[i])) slots.push(i);
  }
  return slots;
}

/**
 * Check the list itself: every word is plain capitals of a playable length, has
 * at least two consonants and at least one vowel, and no word appears twice.
 * Throws on the first bad entry, so a bad list fails loudly at boot, not in play.
 */
export function checkWords(list) {
  const seen = new Set();
  for (const entry of list) {
    const word = entry.w;
    if (typeof word !== 'string' || !/^[A-Z]{4,9}$/.test(word)) {
      throw new Error(`bad word in list: ${String(word)}`);
    }
    if (seen.has(word)) throw new Error(`duplicate word in list: ${word}`);
    seen.add(word);
    const bones = skeletonOf(word).filter((ch) => ch !== '').length;
    if (bones < 2) throw new Error(`word dries out to nothing: ${word}`);
    if (vowelSlots(word).length === 0) throw new Error(`word has no vowels: ${word}`);
    if (typeof entry.clue !== 'string' || entry.clue.trim() === '') {
      throw new Error(`word has no clue: ${word}`);
    }
  }
  return list.length;
}
