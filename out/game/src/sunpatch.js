import { GardenLedger } from './garden-ledger.js';
import { GardenView } from './garden-view.js';
import { listenForGardenInput, shiftBed } from './garden-controls.js';
import { gardenChimes } from './chimes.js';
import { chooseSeed } from './seed-stream.js';

const TITLE_STATUS = 'Sunpatch. Click Start Garden or press Enter.';
const START_STATUS = 'Water a bed, pick a ripe crop, or sow a seed.';
const STANDING_HINT = 'Choose a tool or seed, then tend a bed.';
const LIVE_FRAME_INTERVAL = 1000 / 45;
const DAY = 'overnight';
const scenes = new Map([
  ['sow', [[4, 0], [7, 1], [4, 'water'], [10, 2]]],
  ['grow', [[2, 'water'], [3, 'water'], [5, 'water'], [7, 'water'], [9, 'water'], DAY, [3, 'water']]],
  ['harvest', [
    [9, 'water'], DAY,
    [1, 'harvest'], [2, 'harvest'], [5, 'harvest'], [6, 'harvest'], [8, 'harvest'], [11, 'harvest'],
    [1, 0], [5, 0], [11, 0], [4, 'harvest'], [5, 'water'], DAY, [11, 1], [3, 'harvest'],
  ]],
]);

const query = new URLSearchParams(window.location.search);
const shot = query.get('shot');
// A fixed seed keeps captured garden scenes reproducible across page loads.
const seed = shot ? 1 : chooseSeed(query.get('seed'));
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const view = new GardenView(canvas);
const audio = gardenChimes();
const display = {
  screen: 'title',
  tool: 'water',
  cursor: 2,
  muted: false,
  effect: null,
  message: STANDING_HINT,
};
let garden = new GardenLedger(seed);
status.textContent = TITLE_STATUS;

function announce(message) {
  display.message = message;
  status.textContent = message;
}

function chime(cue) {
  if (!shot && !display.muted) audio.play(cue);
}

function publish(result, bed) {
  const { message, cue } = result;
  announce(message);
  display.effect = bed !== undefined && cue
    ? { bed, cue, started: performance.now() }
    : null;
  if (cue) chime(cue);
}

function beginYear() {
  garden = new GardenLedger(seed);
  display.screen = 'play';
  display.cursor = 2;
  display.tool = 'water';
  display.effect = null;
  announce(START_STATUS);
  chime('select');
}

function useBed(index) {
  display.cursor = index;
  publish(garden.tend(index, display.tool), index);
}

function advanceDay() {
  publish(garden.nextDay());
  if (garden.complete) display.screen = 'over';
}

function receive(command, value) {
  if (command === 'mute') {
    display.muted = !display.muted;
    chime('select');
    return;
  }
  if (command === 'restart' ||
      (command === 'confirm' && (display.screen === 'title' || display.screen === 'over'))) {
    beginYear();
    return;
  }
  if (command === 'pause') {
    if (display.screen === 'play') display.screen = 'paused';
    else if (display.screen === 'paused') display.screen = 'play';
    return;
  }
  if (display.screen !== 'play') return;

  switch (command) {
    case 'move':
      display.cursor = shiftBed(display.cursor, value);
      break;
    case 'tool':
      display.tool = value;
      chime('select');
      break;
    case 'bed':
    case 'confirm':
      useBed(value ?? display.cursor);
      break;
    case 'buy':
      publish(garden.buy(value ?? display.tool));
      break;
    case 'sell':
      publish(garden.sell());
      break;
    case 'day':
      advanceDay();
      break;
  }
}

function stage(name) {
  if (!scenes.has(name)) return;
  display.screen = 'play';
  for (const [scene, actions] of scenes) {
    for (const action of actions) {
      if (action === DAY) {
        advanceDay();
      } else {
        const [bedNumber, implement] = action;
        display.tool = implement;
        useBed(bedNumber - 1);
      }
    }
    if (scene === name) break;
  }
}

if (shot) {
  stage(shot);
  const paint = () => view.draw(garden, display, 220);
  window.addEventListener('resize', () => {
    view.ink.fit();
    paint();
  });
  requestAnimationFrame(() => {
    paint();
    requestAnimationFrame(() => {
      paint();
      window.__shotReady = true;
    });
  });
} else {
  for (const event of ['keydown', 'pointerdown', 'pointerup']) {
    window.addEventListener(event, audio.unlock, { capture: true, passive: true });
  }
  listenForGardenInput(canvas, (x, y) => view.ink.project(x, y),
    () => ({ garden, screen: display.screen }), receive, index => { display.cursor = index; });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && display.screen === 'play') display.screen = 'paused';
  });
  window.addEventListener('resize', () => view.ink.fit());

  let lastPaint = -Infinity;
  function frame(now) {
    if (now - lastPaint >= LIVE_FRAME_INTERVAL) {
      const elapsed = display.effect ? Math.max(0, now - display.effect.started) : Infinity;
      view.draw(garden, display, elapsed);
      lastPaint = now;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
