// Every tuning number and colour in one place. The playfield is a fixed 1280x720
// logical area; the renderer scales it to the window, so no rule below depends on
// the screen size. The look is a dry desert at dusk: sand, bone and ink, with water
// blue kept for the vowels, because water is what the drought took.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Words in a level, and how many levels a full run has. */
export const LEVEL = { words: 6, max: 5 };

/** Word lengths a level draws from: words grow as the run goes on. */
export const LEVEL_BANDS = [
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [8, 9],
];

/** Guesses a word allows before it is given up on. */
export const TRIES = 3;

/** Lives in a run: a failed word costs one. */
export const LIVES = 3;

/** Seconds on the clock at the start, and seconds a solved word adds back. */
export const CLOCK = { start: 180, bonus: 10 };

/** Vowel drops (hints) in a run, and the score one costs. */
export const DROPS = { count: 3, cost: 10 };

/** Scoring: a solved word pays its length times this, plus a first-try bonus and a
 * streak bonus of this much per word already solved in a row. */
export const SCORE = { perLetter: 10, firstTry: 10, streak: 5 };

/** The size of a letter tile, and the gap between tiles, in logical pixels. */
export const TILE = { size: 64, gap: 8 };

/** The on-screen keyboard: three rows, in the usual order. */
export const KEYS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

export const PALETTE = {
  backdrop: '#f4ead8',
  sand: '#e8d5ae',
  panel: '#fff8e7',
  panelEdge: '#c9a86a',
  ink: '#2e2118',
  muted: '#8a6f4d',
  bone: '#efe3c2',
  boneEdge: '#b99c5f',
  blank: '#d9c48f',
  water: '#2b7fb8',
  waterDark: '#1d5a86',
  waterPale: '#bfe0f2',
  hit: '#4c9a4c',
  hitDark: '#357a35',
  near: '#d99a26',
  nearDark: '#a87416',
  miss: '#a89a80',
  missDark: '#7d7260',
  bad: '#c0453a',
  gold: '#e0a92e',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'vowel-drought.best';
