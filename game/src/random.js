// A small seeded random number generator (mulberry32), so the same seed always
// deals the same words in the same order: a screenshot staged with ?seed=1 looks
// the same every time it is taken, and a player can replay a run by its seed.

/** Make a generator from an unsigned 32-bit seed. */
export function createRandom(seed) {
  let state = seed >>> 0;
  return {
    /** The next number in [0, 1). */
    next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    /** A whole number from 0 up to (but not including) `n`. */
    int(n) {
      return Math.floor(this.next() * n);
    },
  };
}

/**
 * Shuffle a copy of `list` with the generator, in place on the copy, and return
 * it: the Fisher-Yates shuffle, so every order is equally likely.
 */
export function shuffle(list, rng) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = rng.int(i + 1);
    const held = out[i];
    out[i] = out[j];
    out[j] = held;
  }
  return out;
}
