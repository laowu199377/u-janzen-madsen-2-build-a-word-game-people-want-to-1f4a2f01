// Tiny sounds, made with the Web Audio API and nothing else: no files, no
// network, just a few oscillators. A correct guess climbs, a wrong one falls, a
// drop plinks, a level change rings. Mute keeps the game silent.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext ?? window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, at, dur, type = 'sine', gain = 0.08) {
    const ac = ensure();
    if (!ac || muted) return;
    try {
      if (ac.state === 'suspended') void ac.resume();
      const osc = ac.createOscillator();
      const amp = ac.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      amp.gain.setValueAtTime(gain, ac.currentTime + at);
      amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
      osc.connect(amp);
      amp.connect(ac.destination);
      osc.start(ac.currentTime + at);
      osc.stop(ac.currentTime + at + dur + 0.02);
    } catch {
      // Sound is garnish: a failure here never stops the game.
    }
  }

  return {
    /** Muted or not. */
    get muted() {
      return muted;
    },
    /** Flip the mute. */
    toggleMute() {
      muted = !muted;
      return muted;
    },
    click() {
      tone(660, 0, 0.05, 'triangle', 0.04);
    },
    correct() {
      tone(523.25, 0, 0.12);
      tone(783.99, 0.09, 0.18);
    },
    wrong() {
      tone(220, 0, 0.16, 'sawtooth', 0.05);
      tone(174, 0.1, 0.2, 'sawtooth', 0.05);
    },
    hint() {
      tone(1046.5, 0, 0.1);
      tone(1318.5, 0.07, 0.16);
    },
    over() {
      tone(392, 0, 0.18);
      tone(311, 0.16, 0.18);
      tone(233, 0.32, 0.3);
    },
    win() {
      tone(523.25, 0, 0.12);
      tone(659.25, 0.1, 0.12);
      tone(783.99, 0.2, 0.12);
      tone(1046.5, 0.3, 0.24);
    },
  };
}
