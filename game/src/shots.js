// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh run, steered by a simple autopilot that knows the answers
// (it reads the same world the player plays), so the frame is what a short game
// really looks like and the same seed always gives the same frame.
//
// - start: the title screen, with the rules and the example skeleton on it.
// - play: a word in progress, one guess already marked and the next guess being
//   typed, with a streak going, so the feedback and the keyboard both show.
// - end: a run played to the end of its lives, so the game-over screen carries
//   a real score and real stats.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Type a whole word into the world, letter by letter, then hand it in. */
function typeWord(world, word) {
  for (const ch of word) world.typeLetter(ch);
  world.submitGuess();
}

/** A wrong guess of the right length, drawn from the run's own list, so its marks
 * are a real mix of hits, nears and misses. */
function wrongGuess(world) {
  const state = world.state;
  for (const entry of state.runWords) {
    if (entry.w.length === state.word.length && entry.w !== state.word) {
      typeWord(world, entry.w);
      return;
    }
  }
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and
 * return the screen to draw over it and the best score to show. `seed` varies the
 * play scene: an odd seed plays further in, so the second play shot shows a later
 * level, a longer word and a streak.
 */
export function stageShot(name, world, seed) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    return { screen: SCREEN_TITLE, best: 0 };
  }
  world.startGame();
  const state = world.state;
  if (name === 'play') {
    // Solve the first word outright, then start the second with a wrong guess so
    // its coloured marks show, and type the first letters of the right answer.
    typeWord(world, state.word);
    if (state.screen !== 'play') return { screen: SCREEN_OVER, best: state.score };
    wrongGuess(world);
    if (state.screen !== 'play') return { screen: SCREEN_OVER, best: state.score };
    const answer = state.word;
    const half = Math.max(1, Math.floor(answer.length / 2));
    for (let i = 0; i < half; i += 1) world.typeLetter(answer[i]);
    if (seed % 2 === 1) {
      // A later scene: finish this word, then solve the rest of the level, so
      // the shot opens on level 2 with a longer word, a streak and a big score.
      for (let i = half; i < answer.length; i += 1) world.typeLetter(answer[i]);
      world.submitGuess();
      if (state.screen !== 'play') return { screen: SCREEN_OVER, best: state.score };
      let guard = 0;
      while (state.screen === 'play' && state.level === 1 && guard < 10) {
        guard += 1;
        typeWord(world, state.word);
      }
      if (state.screen !== 'play') return { screen: SCREEN_OVER, best: state.score };
      const next = state.word;
      for (let i = 0; i < 2; i += 1) world.typeLetter(next[i]);
    }
    return { screen: SCREEN_PLAY, best: state.score };
  }
  // The end scene: solve a couple, then spend every life on wrong guesses, so
  // the game-over screen shows a real score, a real streak and real stats.
  typeWord(world, state.word);
  if (state.screen !== 'play') return { screen: SCREEN_OVER, best: state.score };
  typeWord(world, state.word);
  if (state.screen !== 'play') return { screen: SCREEN_OVER, best: state.score };
  let guard = 0;
  while (state.screen === 'play' && guard < 40) {
    guard += 1;
    wrongGuess(world);
  }
  return { screen: SCREEN_OVER, best: state.score };
}
