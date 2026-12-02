import { COLS, ROWS } from './config.js';

const MOVES = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
};
const KEYS = {
  Digit1: 0, Digit2: 1, Digit3: 2, KeyW: 'water', KeyH: 'harvest',
  Space: 'pause', Enter: 'confirm', KeyR: 'restart', KeyN: 'day', KeyS: 'sell',
  KeyB: 'buy', KeyM: 'mute',
};

export function moveCursor(index, [dx, dy]) {
  const column = Math.min(COLS - 1, Math.max(0, index % COLS + dx));
  const row = Math.min(ROWS - 1, Math.max(0, Math.floor(index / COLS) + dy));
  return row * COLS + column;
}

export function bindInput(canvas, renderer, dispatch, hover) {
  window.addEventListener('keydown', event => {
    const move = MOVES[event.code];
    if (!move && !(event.code in KEYS)) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    if (move) dispatch('move', move);
    else if (!event.repeat) dispatch(KEYS[event.code]);
  });

  canvas.addEventListener('pointermove', event => {
    if (event.pointerType !== 'touch') hover(renderer.hit(event.clientX, event.clientY));
  });
  canvas.addEventListener('pointerleave', () => hover(null));
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    const hit = renderer.hit(event.clientX, event.clientY);
    if (hit) dispatch(hit.action, hit.value);
  });
}
