import { bindInput, moveCursor } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { createSound } from './sound.js';
import { createWorld } from './world.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number.parseInt(params.get('seed'), 10);
const world = createWorld(Number.isInteger(seed) ? seed : Math.floor(Math.random() * 2 ** 32));
const canvas = document.querySelector('canvas');
const status = document.querySelector('#status');
const renderer = createRenderer(canvas);
const playSound = createSound();
const ui = {
  screen: 'title', tool: 'water', cursor: 2, muted: false, event: null, eventTime: 0,
  message: 'Choose a tool or seed, then tend a bed.',
};

function start() {
  world.reset();
  Object.assign(ui, { screen: 'play', tool: 'water', cursor: 2, event: null });
  announce('Water a bed, pick a ripe crop, or sow a seed.');
}

function announce(message) {
  ui.message = message;
  status.textContent = message;
}

function sound(kind) {
  if (!ui.muted) playSound(kind);
}

function report(event, index) {
  announce(event.text);
  ui.event = { ...event, index };
  ui.eventTime = performance.now();
  sound(event.kind);
}

function dispatch(action, value) {
  if (action === 'mute') {
    ui.muted = !ui.muted;
    sound('select');
    return;
  }
  if (action === 'restart' || action === 'start' ||
      (['confirm', 'pause'].includes(action) && ['title', 'over'].includes(ui.screen))) {
    start();
    sound('select');
    return;
  }
  if (action === 'pause' && ['play', 'paused'].includes(ui.screen)) {
    ui.screen = ui.screen === 'play' ? 'paused' : 'play';
    return;
  }
  if (ui.screen !== 'play') return;
  if (action === 'move') ui.cursor = moveCursor(ui.cursor, value);
  else if (action === 'water' || action === 'harvest' || typeof action === 'number') {
    ui.tool = action;
    sound('select');
  } else if (action === 'bed' || action === 'confirm') {
    ui.cursor = value ?? ui.cursor;
    report(world.tend(ui.cursor, ui.tool), ui.cursor);
  } else if (action === 'buy') {
    const slot = value ?? (typeof ui.tool === 'number' ? ui.tool : null);
    if (slot === null) return announce('Select a seed with 1, 2, or 3 before buying.');
    report(world.buy(slot));
  } else if (action === 'sell') report(world.sell());
  else if (action === 'day') {
    report(world.nextDay());
    if (world.state.over) ui.screen = 'over';
  }
}

if (shot) {
  const scene = stageShot(shot, world);
  Object.assign(ui, scene);
  if (scene.event) {
    ui.event = { ...scene.event, index: scene.cursor };
    ui.message = scene.event.text;
  }
  function paint() {
    renderer.draw(world, ui, 220);
  }
  window.addEventListener('resize', paint);
  requestAnimationFrame(() => {
    paint();
    requestAnimationFrame(() => { window.__shotReady = true; });
  });
} else {
  bindInput(canvas, renderer, dispatch, hit => {
    canvas.style.cursor = hit ? 'pointer' : 'default';
    if (hit?.action === 'bed' && ui.screen === 'play') ui.cursor = hit.value;
  });
  status.textContent = 'Sunpatch. Click Start Garden or press Enter.';
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && ui.screen === 'play') ui.screen = 'paused';
  });
  let last = -Infinity;
  function frame(now) {
    if (now - last >= 1000 / 45) {
      renderer.draw(world, ui, now - ui.eventTime);
      last = now;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
