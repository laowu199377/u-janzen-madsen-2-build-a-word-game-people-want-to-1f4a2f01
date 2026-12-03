// The run itself: the words it deals, the guesses it judges, the clock, the lives
// and the score. It knows nothing about the screen or the keys: input hands it
// letters, the renderer reads its state, and the loop calls step() to run the clock.
// A word is solved by typing it whole; every guess is marked the way word games
// mark them, so a wrong guess still teaches the player something.
import { CLOCK, DROPS, LIVES, LEVEL, LEVEL_BANDS, SCORE, TRIES } from './config.js';
import { WORDS, checkWords, skeletonOf, vowelSlots } from './words.js';
import { shuffle } from './random.js';

export const EVENT_NONE = 0;
/** A guess solved the word. */
export const EVENT_SOLVED = 1;
/** A word ran out of guesses. */
export const EVENT_FAILED = 2;
/** The run is over: lives or time ran out, or every word was solved. */
export const EVENT_OVER = 4;
/** A vowel drop (hint) was spent. */
export const EVENT_HINT = 8;
/** A guess was refused (too short, or not a word the game accepts). */
export const EVENT_BAD = 16;

/** A mark on one letter of a guess: right letter in the right place, right letter
 * in the wrong place, or a letter the word does not hold. */
export const MARK_HIT = 'hit';
export const MARK_NEAR = 'near';
export const MARK_MISS = 'miss';

/**
 * Mark a guess against its word, two passes so a repeated letter is never
 * counted twice: first the letters in the right place, then the letters the word
 * still holds, left to right.
 */
export function markGuess(guess, word) {
  const marks = new Array(word.length).fill(MARK_MISS);
  const left = [];
  for (let i = 0; i < word.length; i += 1) {
    if (guess[i] === word[i]) marks[i] = MARK_HIT;
    else left.push(word[i]);
  }
  for (let i = 0; i < word.length; i += 1) {
    if (marks[i] === MARK_HIT) continue;
    const at = left.indexOf(guess[i]);
    if (at !== -1) {
      marks[i] = MARK_NEAR;
      left.splice(at, 1);
    }
  }
  return marks;
}

/**
 * Deal a run's words: LEVEL.words words per level, drawn from that level's
 * length band, shuffled, no word twice. A band that runs short is topped up
 * from the words the run has not used yet.
 */
function dealWords(rng) {
  checkWords(WORDS);
  const byLength = new Map();
  for (const entry of WORDS) {
    const len = entry.w.length;
    if (!byLength.has(len)) byLength.set(len, []);
    byLength.get(len).push(entry);
  }
  const used = new Set();
  const run = [];
  for (let level = 0; level < LEVEL.max; level += 1) {
    const [low, high] = LEVEL_BANDS[level];
    let pool = [];
    for (let len = low; len <= high; len += 1) {
      for (const entry of byLength.get(len) ?? []) {
        if (!used.has(entry.w)) pool.push(entry);
      }
    }
    pool = shuffle(pool, rng);
    const take = Math.min(LEVEL.words, pool.length);
    for (let i = 0; i < take; i += 1) {
      used.add(pool[i].w);
      run.push(pool[i]);
    }
    if (run.length < (level + 1) * LEVEL.words) {
      const rest = shuffle(WORDS.filter((e) => !used.has(e.w)), rng);
      for (const entry of rest) {
        if (run.length >= (level + 1) * LEVEL.words) break;
        used.add(entry.w);
        run.push(entry);
      }
    }
  }
  return run;
}

/** A fresh world: a title screen over a run that has not started yet. */
export function createWorld(rng) {
  const state = {
    screen: 'title',
    level: 1,
    wordIndex: 0,
    runWords: [],
    word: '',
    clue: '',
    skeleton: [],
    revealed: new Set(),
    guesses: [],
    input: '',
    triesLeft: TRIES,
    lives: LIVES,
    score: 0,
    combo: 0,
    bestCombo: 0,
    solved: 0,
    timeLeft: CLOCK.start,
    drops: DROPS.count,
    message: '',
    messageKind: '',
    best: 0,
    stats: { guessed: 0, firstTry: 0, hints: 0 },
    overReason: '',
    shake: 0,
    pop: 0,
    popText: '',
  };

  const world = {
    state,
    rng,

    /** Deal a new run and put the first word up. */
    reset() {
      state.runWords = dealWords(rng);
      state.level = 1;
      state.wordIndex = 0;
      state.lives = LIVES;
      state.score = 0;
      state.combo = 0;
      state.bestCombo = 0;
      state.solved = 0;
      state.timeLeft = CLOCK.start;
      state.drops = DROPS.count;
      state.stats = { guessed: 0, firstTry: 0, hints: 0 };
      state.overReason = '';
      state.message = '';
      state.messageKind = '';
      state.shake = 0;
      state.pop = 0;
      state.popText = '';
      loadWord();
    },

    /** Start the run from the title screen. */
    startGame() {
      world.reset();
      state.screen = 'play';
    },

    /** A letter typed toward the current guess. */
    typeLetter(ch) {
      if (state.screen !== 'play') return;
      if (state.input.length >= state.word.length) return;
      state.input += ch;
    },

    /** Take the last letter off the current guess. */
    backspace() {
      if (state.screen !== 'play') return;
      state.input = state.input.slice(0, -1);
    },

    /** Hand the current guess in. */
    submitGuess() {
      if (state.screen !== 'play') return EVENT_NONE;
      if (state.input.length !== state.word.length) {
        state.message = `That word has ${state.word.length} letters.`;
        state.messageKind = 'bad';
        state.shake = 0.35;
        return EVENT_BAD;
      }
      const guess = state.input;
      state.input = '';
      state.stats.guessed += 1;
      const marks = markGuess(guess, state.word);
      state.guesses.push({ text: guess, marks });
      if (guess === state.word) return solveWord();
      state.triesLeft -= 1;
      state.combo = 0;
      if (state.triesLeft > 0) {
        state.message = `${state.triesLeft} ${state.triesLeft === 1 ? 'try' : 'tries'} left for this word.`;
        state.messageKind = 'miss';
        return EVENT_NONE;
      }
      return failWord();
    },

    /** Spend a vowel drop: reveal the next hidden vowel, for a few points. */
    useHint() {
      if (state.screen !== 'play') return EVENT_NONE;
      if (state.drops <= 0) {
        state.message = 'No vowel drops left.';
        state.messageKind = 'bad';
        return EVENT_BAD;
      }
      const slots = vowelSlots(state.word).filter((i) => !state.revealed.has(i));
      if (slots.length === 0) {
        state.message = 'Every vowel is already showing.';
        state.messageKind = 'bad';
        return EVENT_BAD;
      }
      state.drops -= 1;
      state.stats.hints += 1;
      state.score = Math.max(0, state.score - DROPS.cost);
      state.revealed.add(slots[0]);
      state.message = `A drop falls: the ${state.word[slots[0]]} comes back.`;
      state.messageKind = 'hint';
      return EVENT_HINT;
    },

    /** The clock, and the little timers: only the play screen runs them. */
    step(dt) {
      if (state.screen !== 'play') return EVENT_NONE;
      if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);
      if (state.pop > 0) state.pop = Math.max(0, state.pop - dt);
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        return endRun('time');
      }
      return EVENT_NONE;
    },
  };

  /** Put the next word of the run up. True when the run is over (no words left). */
  function loadWord() {
    const at = (state.level - 1) * LEVEL.words + state.wordIndex;
    if (at >= state.runWords.length) {
      endRun('win');
      return true;
    }
    const entry = state.runWords[at];
    state.word = entry.w;
    state.clue = entry.clue;
    state.skeleton = skeletonOf(entry.w);
    state.revealed = new Set();
    state.guesses = [];
    state.input = '';
    state.triesLeft = TRIES;
    return false;
  }

  /** A solved word: pay it, add time, and move on. */
  function solveWord() {
    const firstTry = state.triesLeft === TRIES;
    const points = state.word.length * SCORE.perLetter
      + (firstTry ? SCORE.firstTry : 0)
      + state.combo * SCORE.streak;
    state.score += points;
    state.solved += 1;
    if (firstTry) state.stats.firstTry += 1;
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    state.timeLeft += CLOCK.bonus;
    state.pop = 1.1;
    state.popText = `+${points}`;
    state.message = firstTry
      ? 'First try! The vowels rush back.'
      : 'Solved! The vowels rush back.';
    state.messageKind = 'hit';
    state.wordIndex += 1;
    if (state.wordIndex >= LEVEL.words) {
      state.wordIndex = 0;
      state.level += 1;
    }
    const ended = loadWord();
    return ended ? EVENT_SOLVED | EVENT_OVER : EVENT_SOLVED;
  }

  /** A word given up on: lose a life, show the word, and move on. */
  function failWord() {
    state.lives -= 1;
    state.message = `The word was ${state.word}. It dries out again.`;
    state.messageKind = 'bad';
    if (state.lives <= 0) return endRun('lives');
    state.wordIndex += 1;
    if (state.wordIndex >= LEVEL.words) {
      state.wordIndex = 0;
      state.level += 1;
    }
    const ended = loadWord();
    return ended ? EVENT_FAILED | EVENT_OVER : EVENT_FAILED;
  }

  /** End the run, for whatever reason, and remember the best score. */
  function endRun(reason) {
    state.overReason = reason;
    state.screen = reason === 'win' ? 'win' : 'over';
    if (state.score > state.best) state.best = state.score;
    return EVENT_OVER;
  }

  return world;
}
