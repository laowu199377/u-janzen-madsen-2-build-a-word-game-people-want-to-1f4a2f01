// Keyboard and mouse, read once a frame: letters queue up as they are typed, and
// actions (confirm, pause, mute, hint) and clicks are taken as bit flags and
// points, so the loop never misses a press that landed between two frames.
// Clicks are reported in the playfield's logical coordinates, so the renderer and
// this module agree on where a button is whatever the window's size.
import { FIELD } from './config.js';

/** Start, restart, or confirm: Space, Enter, or a click. */
export const ACTION_CONFIRM = 1;
/** Pause or resume: P or Escape. */
export const ACTION_PAUSE = 2;
/** Mute or unmute: M. */
export const ACTION_MUTE = 4;
/** Spend a vowel drop: H. */
export const ACTION_HINT = 8;

/** Turn a client point on the canvas into a point in the logical playfield. */
function toLogical(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * FIELD.width,
    y: ((clientY - rect.top) / rect.height) * FIELD.height,
  };
}

/** Listen on the canvas and the window; hand the loop what happened. */
export function createInput(canvas) {
  let actions = 0;
  const letters = [];
  const clicks = [];
  let pointer = { x: -1, y: -1 };

  function onKey(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (key === ' ' || key === 'Enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
      return;
    }
    if (key === 'p' || key === 'P' || key === 'Escape') {
      actions |= ACTION_PAUSE;
      return;
    }
    if (key === 'm' || key === 'M') {
      actions |= ACTION_MUTE;
      return;
    }
    if (key === 'h' || key === 'H') {
      actions |= ACTION_HINT;
      return;
    }
    if (key === 'Backspace') {
      letters.push('\b');
      event.preventDefault();
      return;
    }
    if (/^[a-zA-Z]$/.test(key)) letters.push(key.toUpperCase());
  }

  function onPointer(event) {
    pointer = toLogical(canvas, event.clientX, event.clientY);
  }

  function onClick(event) {
    const at = toLogical(canvas, event.clientX, event.clientY);
    clicks.push(at);
    actions |= ACTION_CONFIRM;
  }

  window.addEventListener('keydown', onKey);
  canvas.addEventListener('pointermove', onPointer);
  canvas.addEventListener('click', onClick);

  return {
    /** The actions queued since the last call, as a bit flag; calling clears them. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The letters typed since the last call, in order ('\b' is a backspace). */
    takeLetters() {
      return letters.splice(0, letters.length);
    },
    /** The clicks since the last call, each a logical { x, y }. */
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
    /** Where the pointer is now, in logical coordinates (-1, -1 when it never moved). */
    pointer() {
      return pointer;
    },
  };
}
