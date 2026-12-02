import { GRID, varieties } from './almanac.js';

const bounds = (x, y, w, h) => ({ x, y, w, h });

export const layout = {
  prompt: bounds(624, 132, 204, 47),
  water: bounds(44, 633, 262, 49),
  harvest: bounds(316, 633, 161, 49),
  sound: bounds(765, 642, 71, 29),
  sell: bounds(873, 507, 360, 45),
  day: bounds(873, 595, 360, 48),
  seedRow: slot => bounds(873, 179 + slot * 54, 360, 48),
  seedPrice: slot => bounds(1130, 186 + slot * 54, 96, 30),
  bed: i => bounds(
    GRID.x + (i % GRID.across) * GRID.dx,
    GRID.y + Math.floor(i / GRID.across) * GRID.dy,
    GRID.w, GRID.h,
  ),
};

const directions = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};
const shortcuts = {
  Digit1: ['tool', 0],
  Digit2: ['tool', 1],
  Digit3: ['tool', 2],
  KeyW: ['tool', 'water'],
  KeyH: ['tool', 'harvest'],
  Enter: ['confirm'],
  KeyN: ['day'],
  KeyS: ['sell'],
  KeyB: ['buy'],
  Space: ['pause'],
  KeyR: ['restart'],
  KeyM: ['mute'],
};

export function shiftBed(index, [east, south]) {
  const clip = (value, limit) => Math.max(0, Math.min(limit - 1, value));
  const column = clip(index % GRID.across + east, GRID.across);
  const row = clip(Math.floor(index / GRID.across) + south, GRID.down);
  return row * GRID.across + column;
}

function locate(point, garden, screen) {
  if (!point) return null;
  const [x, y] = point;
  const inside = rect => x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;

  if (inside(layout.sound)) return ['mute'];
  if (screen !== 'play') {
    return inside(layout.prompt) ? [screen === 'paused' ? 'pause' : 'restart'] : null;
  }
  if (inside(layout.water)) return ['tool', 'water'];
  if (inside(layout.harvest)) return ['tool', 'harvest'];
  if (inside(layout.day)) return ['day'];
  if (inside(layout.sell) && garden.basketTotal) return ['sell'];

  for (const [slot, plant] of garden.chapter.market.entries()) {
    if (inside(layout.seedPrice(slot))) {
      return garden.coins >= varieties[plant].price ? ['buy', slot] : null;
    }
    if (inside(layout.seedRow(slot))) return ['tool', slot];
  }
  for (let i = 0; i < garden.beds.length; i += 1) {
    if (inside(layout.bed(i))) return ['bed', i];
  }
  return null;
}

export function listenForGardenInput(canvas, toField, readGame, receive, hover) {
  function target(event) {
    const { garden, screen } = readGame();
    return locate(toField(event.clientX, event.clientY), garden, screen);
  }

  window.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const code = event.code;
    if (Object.hasOwn(directions, code)) {
      event.preventDefault();
      receive('move', directions[code]);
    } else if (Object.hasOwn(shortcuts, code)) {
      event.preventDefault();
      if (!event.repeat) receive(...shortcuts[code]);
    }
  });

  canvas.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    const command = target(event);
    canvas.style.cursor = command ? 'pointer' : 'default';
    if (command?.[0] === 'bed') hover(command[1]);
  });
  canvas.addEventListener('pointerleave', () => { canvas.style.cursor = 'default'; });
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    const command = target(event);
    if (command) receive(...command);
  });
}
