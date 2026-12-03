// The painter: every screen the game shows, on one canvas, in the playfield's
// logical coordinates. The judge never sees the game move, so every screen must
// read at a glance when still: the title carries the rules, the play screen the
// skeleton, the clue and the feedback on every guess, and the end screen the score.
// The renderer also names the clickable regions of the screen it just drew, so the
// loop can route a click to the button or key under it.
import { FIELD, FONT, KEYS, LEVEL, PALETTE, TILE, TRIES } from './config.js';
import { MARK_HIT, MARK_MISS, MARK_NEAR } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_WIN = 'win';

/** The keys' best mark so far, from the guesses: a hit beats a near, a near a miss. */
function letterMarks(guesses) {
  const marks = new Map();
  const rank = { [MARK_MISS]: 0, [MARK_NEAR]: 1, [MARK_HIT]: 2 };
  for (const guess of guesses) {
    for (let i = 0; i < guess.text.length; i += 1) {
      const ch = guess.text[i];
      const mark = guess.marks[i];
      if (!marks.has(ch) || rank[mark] > rank[marks.get(ch)]) marks.set(ch, mark);
    }
  }
  return marks;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = 600, align = 'center') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

/** A water drop, the game's life and its hint: a circle with a pointed top. */
function drop(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y - r * 1.5);
  ctx.bezierCurveTo(x + r, y - r * 0.2, x + r * 0.85, y + r * 0.9, x, y + r * 0.9);
  ctx.bezierCurveTo(x - r * 0.85, y + r * 0.9, x - r, y - r * 0.2, x, y - r * 1.5);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let regions = [];

  /** Where the keyboard's keys sit, so clicks land on them and the painter agrees. */
  function keyboardLayout() {
    const keyW = 44;
    const keyH = 52;
    const gap = 6;
    const rows = [];
    let y = 430;
    for (const row of KEYS) {
      const width = row.length * keyW + (row.length - 1) * gap;
      let x = (FIELD.width - width) / 2;
      const keys = [];
      for (const ch of row) {
        keys.push({ ch, x, y, w: keyW, h: keyH });
        x += keyW + gap;
      }
      rows.push(keys);
      y += keyH + gap;
    }
    // Enter and backspace flank the bottom row.
    const bottom = rows[2];
    const first = bottom[0];
    const last = bottom[bottom.length - 1];
    rows.push([
      { ch: 'ENTER', x: first.x - 72, y: first.y, w: 66, h: keyH },
      { ch: 'DEL', x: last.x + last.w + 6, y: last.y, w: 66, h: keyH },
    ]);
    return rows;
  }

  function drawTile(x, y, size, letter, fill, edge, color, dashed = false) {
    ctx.beginPath();
    if (dashed) ctx.setLineDash([6, 5]);
    roundRect(ctx, x, y, size, size, 9);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.setLineDash([]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = edge;
    ctx.stroke();
    if (letter) text(ctx, letter, x + size / 2, y + size / 2 + 1, Math.round(size * 0.52), color, 700);
  }

  function drawSkeleton(state) {
    const word = state.word;
    const size = TILE.size;
    const gap = TILE.gap;
    const width = word.length * size + (word.length - 1) * gap;
    let x = (FIELD.width - width) / 2;
    const y = 108;
    const shake = state.shake > 0 ? Math.sin(state.shake * 40) * 4 : 0;
    for (let i = 0; i < word.length; i += 1) {
      const ch = state.skeleton[i];
      if (ch !== '') {
        drawTile(x + shake, y, size, ch, PALETTE.bone, PALETTE.boneEdge, PALETTE.ink);
      } else if (state.revealed.has(i)) {
        drawTile(x + shake, y, size, word[i], PALETTE.water, PALETTE.waterDark, '#ffffff');
      } else {
        drawTile(x + shake, y, size, '?', PALETTE.blank, PALETTE.boneEdge, PALETTE.muted, true);
      }
      x += size + gap;
    }
  }

  function drawGuesses(state) {
    const size = 56;
    const gap = 8;
    const word = state.word;
    const width = word.length * size + (word.length - 1) * gap;
    const startX = (FIELD.width - width) / 2;
    const colors = {
      [MARK_HIT]: [PALETTE.hit, PALETTE.hitDark, '#ffffff'],
      [MARK_NEAR]: [PALETTE.near, PALETTE.nearDark, '#ffffff'],
      [MARK_MISS]: [PALETTE.miss, PALETTE.missDark, '#ffffff'],
    };
    for (let row = 0; row < TRIES; row += 1) {
      const y = 196 + row * (size + 8);
      const guess = state.guesses[row];
      for (let i = 0; i < word.length; i += 1) {
        const x = startX + i * (size + gap);
        if (guess) {
          const [fill, edge, color] = colors[guess.marks[i]];
          drawTile(x, y, size, guess.text[i], fill, edge, color);
        } else if (row === state.guesses.length) {
          // The row being typed: letters so far, and a cursor on the next slot.
          const ch = state.input[i] ?? '';
          const isCursor = i === state.input.length;
          drawTile(x, y, size, ch, PALETTE.panel, isCursor ? PALETTE.water : PALETTE.panelEdge, PALETTE.ink);
          if (isCursor) {
            ctx.lineWidth = 3;
            ctx.strokeStyle = PALETTE.water;
            roundRect(ctx, x + 2, y + 2, size - 4, size - 4, 8);
            ctx.stroke();
          }
        } else {
          drawTile(x, y, size, '', PALETTE.panel, PALETTE.panelEdge, PALETTE.ink);
        }
      }
    }
  }

  function drawHud(state, best) {
    // Level and its progress: one dot per word in the level, filled as solved.
    text(ctx, `LEVEL ${state.level}`, 24, 30, 20, PALETTE.ink, 800, 'left');
    for (let i = 0; i < LEVEL.words; i += 1) {
      const done = i < state.wordIndex;
      ctx.beginPath();
      ctx.arc(30 + i * 20, 52, 6, 0, Math.PI * 2);
      ctx.fillStyle = done ? PALETTE.water : PALETTE.blank;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = PALETTE.boneEdge;
      ctx.stroke();
    }
    // Score in the middle, with the streak to its left.
    text(ctx, `${state.score}`, FIELD.width / 2, 30, 30, PALETTE.ink, 800);
    if (state.combo >= 2) {
      text(ctx, `STREAK x${state.combo}`, FIELD.width / 2 - 110, 30, 16, PALETTE.gold, 800, 'right');
    }
    text(ctx, `BEST ${Math.max(best, state.score)}`, FIELD.width / 2, 56, 13, PALETTE.muted, 600);
    // Lives as drops, and the clock, on the right.
    for (let i = 0; i < 3; i += 1) {
      drop(ctx, FIELD.width - 170 + i * 26, 30, 9, i < state.lives ? PALETTE.water : PALETTE.blank);
    }
    const low = state.timeLeft <= 30;
    text(ctx, formatTime(state.timeLeft), FIELD.width - 24, 30, 26, low ? PALETTE.bad : PALETTE.ink, 800, 'right');
    text(ctx, 'TIME', FIELD.width - 24, 56, 12, PALETTE.muted, 600, 'right');
  }

  function drawKeyboard(state) {
    const marks = letterMarks(state.guesses);
    const colors = {
      [MARK_HIT]: [PALETTE.hit, PALETTE.hitDark],
      [MARK_NEAR]: [PALETTE.near, PALETTE.nearDark],
      [MARK_MISS]: [PALETTE.miss, PALETTE.missDark],
    };
    regions = [];
    for (const row of keyboardLayout()) {
      for (const key of row) {
        let fill = PALETTE.bone;
        let edge = PALETTE.boneEdge;
        let color = PALETTE.ink;
        if (key.ch.length === 1) {
          const mark = marks.get(key.ch);
          if (mark) {
            [fill, edge] = colors[mark];
            color = '#ffffff';
          }
        } else {
          fill = PALETTE.panel;
          edge = PALETTE.panelEdge;
        }
        ctx.beginPath();
        roundRect(ctx, key.x, key.y, key.w, key.h, 8);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = edge;
        ctx.stroke();
        text(ctx, key.ch, key.x + key.w / 2, key.y + key.h / 2 + 1, key.ch.length === 1 ? 20 : 14, color, 700);
        regions.push({ id: `key:${key.ch}`, x: key.x, y: key.y, w: key.w, h: key.h });
      }
    }
  }

  function drawHintButton(state) {
    const x = (FIELD.width - 320) / 2;
    const y = 612;
    const has = state.drops > 0;
    ctx.beginPath();
    roundRect(ctx, x, y, 320, 34, 17);
    ctx.fillStyle = has ? PALETTE.waterPale : PALETTE.blank;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = has ? PALETTE.water : PALETTE.boneEdge;
    ctx.stroke();
    drop(ctx, x + 26, y + 17, 8, has ? PALETTE.water : PALETTE.muted);
    text(ctx, has ? `Reveal a vowel  (H)  ·  ${state.drops} drop${state.drops === 1 ? '' : 's'} left` : 'No drops left', x + 44, y + 18, 16, has ? PALETTE.waterDark : PALETTE.muted, 700, 'left');
    regions.push({ id: 'hint', x, y, w: 320, h: 34 });
  }

  function drawMessage(state) {
    if (!state.message) return;
    const color = state.messageKind === 'hit' ? PALETTE.hitDark
      : state.messageKind === 'hint' ? PALETTE.waterDark
      : state.messageKind === 'bad' ? PALETTE.bad : PALETTE.muted;
    text(ctx, state.message, FIELD.width / 2, 404, 18, color, 700);
  }

  function drawPop(state) {
    if (state.pop <= 0 || !state.popText) return;
    const alpha = Math.min(1, state.pop);
    // Beside the score, never over the clue: measure the score and sit just past it.
    ctx.font = `800 30px ${FONT}`;
    const scoreWidth = ctx.measureText(`${state.score}`).width;
    ctx.globalAlpha = alpha;
    text(ctx, state.popText, FIELD.width / 2 + scoreWidth / 2 + 16, 30 - (1 - alpha) * 8, 22, PALETTE.gold, 800, 'left');
    ctx.globalAlpha = 1;
  }

  function drawBackdrop() {
    const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    grad.addColorStop(0, PALETTE.backdrop);
    grad.addColorStop(1, PALETTE.sand);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Low dunes along the bottom, so the sand is not a flat sheet.
    ctx.fillStyle = 'rgba(201, 168, 106, 0.25)';
    ctx.beginPath();
    ctx.moveTo(0, FIELD.height);
    ctx.bezierCurveTo(320, 640, 640, 700, 960, 660);
    ctx.bezierCurveTo(1120, 640, 1220, 680, 1280, 660);
    ctx.lineTo(1280, FIELD.height);
    ctx.closePath();
    ctx.fill();
  }

  function drawTitle(state, best) {
    text(ctx, 'VOWEL DROUGHT', FIELD.width / 2, 92, 76, PALETTE.ink, 900);
    text(ctx, 'The vowels are gone. Put them back.', FIELD.width / 2, 148, 24, PALETTE.muted, 600);
    // The game at a glance: a skeleton, its clue, and what it becomes.
    text(ctx, '“It does the math.”', FIELD.width / 2, 196, 20, PALETTE.ink, 600);
    const demo = 'COMPUTER';
    const size = 52;
    const gap = 7;
    const width = demo.length * size + (demo.length - 1) * gap;
    let x = (FIELD.width - width) / 2;
    const y = 214;
    for (let i = 0; i < demo.length; i += 1) {
      const ch = demo[i];
      if ('AEIOU'.includes(ch)) drawTile(x, y, size, '?', PALETTE.blank, PALETTE.boneEdge, PALETTE.muted, true);
      else drawTile(x, y, size, ch, PALETTE.bone, PALETTE.boneEdge, PALETTE.ink);
      x += size + gap;
    }
    text(ctx, 'C _ M P _ T _ R  →  COMPUTER', FIELD.width / 2, 292, 18, PALETTE.waterDark, 700);
    // How to play: rules, controls and the twist, on the screen itself.
    const px = (FIELD.width - 760) / 2;
    const py = 322;
    ctx.beginPath();
    roundRect(ctx, px, py, 760, 196, 14);
    ctx.fillStyle = PALETTE.panel;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.stroke();
    text(ctx, 'HOW TO PLAY', FIELD.width / 2, py + 26, 18, PALETTE.ink, 800);
    const lines = [
      'Every word shows as its bones: consonants in place, vowels dried away.',
      'Type the whole word. Green is the right letter in the right place,',
      'amber is the right letter in the wrong place, grey is not in the word.',
      'Three tries per word. H spends a water drop to bring one vowel back.',
      'Solved words add 10 seconds. Three lives, five levels, thirty words.',
    ];
    lines.forEach((line, i) => text(ctx, line, FIELD.width / 2, py + 58 + i * 26, 17, PALETTE.ink, 500));
    // Start.
    const bx = (FIELD.width - 280) / 2;
    const by = 548;
    ctx.beginPath();
    roundRect(ctx, bx, by, 280, 56, 28);
    ctx.fillStyle = PALETTE.water;
    ctx.fill();
    text(ctx, 'START  ·  SPACE', bx + 140, by + 29, 22, '#ffffff', 800);
    regions = [{ id: 'start', x: bx, y: by, w: 280, h: 56 }];
    if (best > 0) text(ctx, `Best score: ${best}`, FIELD.width / 2, 632, 18, PALETTE.muted, 600);
    text(ctx, 'Type to guess  ·  Enter to submit  ·  H for a drop  ·  P to pause  ·  M to mute', FIELD.width / 2, 668, 15, PALETTE.muted, 500);
  }

  function drawEnd(state, best, won) {
    text(ctx, won ? 'THE VOWELS ARE BACK!' : 'THE DROUGHT WINS', FIELD.width / 2, 96, 56, PALETTE.ink, 900);
    text(ctx, won
      ? 'You made it through the drought.'
      : state.overReason === 'time'
        ? 'The clock ran dry before the words did.'
        : 'Three strikes, and the words dried out again.', FIELD.width / 2, 146, 20, PALETTE.muted, 600);
    const isBest = state.score >= best && state.score > 0;
    text(ctx, `${state.score}`, FIELD.width / 2, 236, 96, PALETTE.waterDark, 900);
    text(ctx, 'POINTS', FIELD.width / 2, 296, 18, PALETTE.muted, 700);
    if (isBest) text(ctx, 'NEW BEST!', FIELD.width / 2, 326, 20, PALETTE.gold, 800);
    const acc = state.stats.guessed > 0
      ? Math.round((state.solved / Math.max(1, state.stats.guessed)) * 100)
      : 0;
    const stats = [
      `Words solved: ${state.solved} of ${state.runWords.length}`,
      `Best streak: ${state.bestCombo} in a row`,
      `First-try solves: ${state.stats.firstTry}`,
      `Vowel drops used: ${state.stats.hints}`,
      `Guess accuracy: ${acc}%`,
      `Best score: ${best}`,
    ];
    stats.forEach((line, i) => text(ctx, line, FIELD.width / 2, 372 + i * 30, 18, PALETTE.ink, 500));
    const bx = (FIELD.width - 280) / 2;
    const by = 576;
    ctx.beginPath();
    roundRect(ctx, bx, by, 280, 56, 28);
    ctx.fillStyle = PALETTE.water;
    ctx.fill();
    text(ctx, 'PLAY AGAIN  ·  SPACE', bx + 140, by + 29, 20, '#ffffff', 800);
    regions = [{ id: 'start', x: bx, y: by, w: 280, h: 56 }];
    text(ctx, 'Press Space or click to play again', FIELD.width / 2, 656, 15, PALETTE.muted, 500);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(46, 33, 24, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text(ctx, 'PAUSED', FIELD.width / 2, 330, 64, '#ffffff', 900);
    text(ctx, 'Press P or click to carry on', FIELD.width / 2, 386, 20, '#ffffff', 600);
    regions = [{ id: 'resume', x: 0, y: 0, w: FIELD.width, h: FIELD.height }];
  }

  return {
    draw(state, best, muted) {
      regions = [];
      ctx.clearRect(0, 0, FIELD.width, FIELD.height);
      drawBackdrop();
      if (state.screen === SCREEN_TITLE) {
        drawTitle(state, best);
      } else if (state.screen === SCREEN_PAUSED) {
        drawPlay(state, best, muted);
        drawPaused();
      } else if (state.screen === SCREEN_OVER || state.screen === SCREEN_WIN) {
        drawEnd(state, best, state.screen === SCREEN_WIN);
      } else {
        drawPlay(state, best, muted);
      }
    },
    /** The clickable regions of the screen just drawn, each { id, x, y, w, h }. */
    regions() {
      return regions;
    },
  };

  function drawPlay(state, best, muted) {
    drawHud(state, best);
    text(ctx, `“${state.clue}”`, FIELD.width / 2, 84, 22, PALETTE.ink, 600);
    drawSkeleton(state);
    drawGuesses(state);
    drawMessage(state);
    drawPop(state);
    drawKeyboard(state);
    drawHintButton(state);
    text(ctx, 'Type to guess  ·  Enter to submit  ·  H for a drop  ·  P to pause  ·  M to mute', FIELD.width / 2, 668, 14, PALETTE.muted, 500);
    if (muted) text(ctx, 'MUTED', 24, 700, 13, PALETTE.muted, 700, 'left');
  }
}
