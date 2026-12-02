import { BEDS, BONUS, COLS, CROPS, DAYS, FIELD, PANEL_X, SEASONS, WATER } from './config.js';
import { createArt } from './art.js';
import { createPaint } from './paint.js';
import { ready } from './world.js';

const INK = '#234337';
const CREAM = '#fff3d5';
const DARK = '#193c36';
const MUTED = '#52664e';
const GOLD = '#ffd477';
const AQUA = '#bde8dc';
const RIGHT = PANEL_X;
const PANEL_WIDTH = 386;
const CENTER = { align: 'center' };
const END = { align: 'right' };
const SERIF = { serif: true };

export function createRenderer(canvas) {
  const paint = createPaint(canvas.getContext('2d'));
  const { ctx, box, oval, line, text } = paint;
  const art = createArt(paint);
  const hits = [];
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    view.scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    view.x = (canvas.width - FIELD.width * view.scale) / 2;
    view.y = (canvas.height - FIELD.height * view.scale) / 2;
  }

  function hit(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) * canvas.width / rect.width - view.x) / view.scale;
    const y = ((clientY - rect.top) * canvas.height / rect.height - view.y) / view.scale;
    return hits.findLast(area => x >= area.x && x < area.x + area.w && y >= area.y && y < area.y + area.h);
  }

  function button(x, y, w, h, label, action, value, fill = GOLD, enabled = true) {
    box(x, y + 3, w, h, 10, enabled ? '#a67f4b' : '#d2bb93');
    box(x, y, w, h, 10, enabled ? fill : '#e5d5b8');
    text(label, x + w / 2, y + h / 2, 15, enabled ? INK : '#6f6c58', CENTER);
    if (enabled && action !== null) hits.push({ x, y, w, h, action, value });
  }

  function panel(y, h) {
    box(RIGHT, y + 5, PANEL_WIDTH, h, 20, '#294b36');
    box(RIGHT, y, PANEL_WIDTH, h, 20, CREAM);
  }

  function masthead(state, season) {
    box(0, 0, 1280, 116, 0, DARK);
    box(0, 111, 1280, 5, 0, '#284b3b');
    art.sun(57, 52, 1.35);
    text('SUNPATCH', 93, 47, 42, CREAM, SERIF);
    text('A GARDEN THROUGH THE YEAR', 96, 81, 13, '#b8cdb5');
    for (const [label, value, x] of [
      ['SCORE', state.score, 359], ['COINS', state.coins, 469], ['YEAR DAY', state.season * DAYS + state.day, 579],
    ]) {
      box(x, 20, 98, 76, 13, '#2c5146');
      text(label, x + 49, 39, 13, '#c3d7bc', CENTER);
      text(value, x + 49, 67, 30, label === 'COINS' ? GOLD : CREAM, CENTER);
    }
    text('SEASON CALENDAR', 705, 23, 13, '#c3d7bc');
    text(season.name + '  /  Day ' + state.day + ' of ' + DAYS, 1241, 23, 14, '#f8eccc', END);
    for (const [i, item] of SEASONS.entries()) {
      const x = 704 + i * 137;
      const current = i === state.season;
      box(x, 38, 127, 57, 10, current ? item.accent : '#2d5449');
      text(item.name, x + 63.5, 54, 15, current ? INK : '#e0ead2', CENTER);
      for (let d = 1; d <= DAYS; d++) {
        const fill = current && d === state.day ? INK :
          (i < state.season || (current && d < state.day) ? '#8aa35b' : current ? '#edf2b6' : '#55776a');
        box(x + 10 + (d - 1) * 18, 68, 15, 16, 4, fill);
        if (current && d === state.day) text(d, x + 17.5 + (d - 1) * 18, 76, 10, CREAM, CENTER);
        else if (d === item.rain && i >= state.season) art.drop(x + 17.5 + (d - 1) * 18, 76, .48, '#5999a7');
      }
    }
  }

  function landscape(season) {
    box(0, 116, 1280, 604, 0, season.land);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 116, 1280, 604);
    ctx.clip();
    for (let i = 0; i < 16; i++) {
      oval((i * 157) % 1300, 130 + (i * 187) % 595, 74 + i * 3, 18 + i * 2, season.light, -.15);
    }
    for (let i = 0; i < 63; i++) {
      const x = (i * 157 + 24) % 1280;
      const y = 127 + (i * 73) % 593;
      if (i % 4 === 0) art.flower(x, y, .65, i % 3 === 0 ? '#fff3c1' : '#f0a870');
      else line([[x-4,y+3],[x,y-2],[x+2,y+3],[x+7,y]], '#608d55', 1.4);
    }
    ctx.restore();
    box(34, 198, 813, 415, 25, '#627b45');
    box(34, 193, 813, 413, 25, season.path);
    box(45, 206, 791, 391, 19, null, '#b38c55', 1.2);
    for (let i = 0; i < 42; i++) {
      oval(56 + (i * 93) % 772, 205 + (i * 41) % 391, 3 + i % 4, 1.5, '#bc955e');
    }
  }

  function gardenHeading(state, season, ui) {
    if (ui.screen === 'title') {
      text('Grow a year of good things.', 49, 142, 36, INK, SERIF);
      text('Sow, soak and sell your way through four seasons.', 50, 173, 17, INK);
      button(624, 132, 204, 47, 'START GARDEN  [ENTER]', 'start');
      return;
    }
    if (ui.screen === 'over' || ui.screen === 'paused') {
      const over = ui.screen === 'over';
      text(over ? 'Game over · Year complete' : 'Garden paused', 49, 143, 33, INK, SERIF);
      text(over ? state.harvested + ' crops picked · ' + state.cleared + ' troubles cleared · Final score ' + state.score :
        'The beds can wait. Press Space to return.', 50, 173, 17, INK);
      button(624, 132, 204, 47, over ? 'GROW AGAIN  [R]' : 'RESUME  [SPACE]', over ? 'start' : 'pause');
      return;
    }
    text(season.name + ' Garden', 49, 143, 34, INK, SERIF);
    text(ui.message, 50, 173, 17, INK);
    box(636, 130, 192, 48, 12, '#e4edb9');
    const raining = season.rain === state.day;
    if (raining) art.drop(657, 153, .85, '#48a8b4');
    else art.sun(657, 153, .64, '#ce8c48');
    const nextSeason = SEASONS[state.season + 1];
    let weather = 'Next rain · Day ' + season.rain;
    let forecast = 'Water before sunset';
    if (raining) {
      weather = 'Rain tonight';
      forecast = 'All beds get soaked';
    } else if (state.day > season.rain) {
      weather = nextSeason ? 'Next rain · Day ' + nextSeason.rain : 'Clear skies';
      forecast = nextSeason ? nextSeason.name : 'Last stretch of the year';
    }
    text(weather, 678, 147, 15, INK);
    text(forecast, 678, 165, 12, MUTED);
  }

  function drawPlot(plot, index, ui, age) {
    const { x: baseX, y: baseY, width: w, height: h, gapX, gapY } = BEDS;
    const x = baseX + (index % COLS) * (w + gapX);
    const y = baseY + Math.floor(index / COLS) * (h + gapY);
    const active = ui.cursor === index;
    const ripe = ready(plot);
    const soil = plot.moisture ? '#684034' : '#925c43';
    const furrow = plot.moisture ? '#805244' : '#af7351';
    box(x, y + 4, w, h, 12, '#805339');
    box(x, y, w, h, 12, '#a16a45', active ? '#fff0a1' : '#b68157', active ? 4 : 1.5);
    box(x + 6, y + 6, w - 12, h - 12, 9, soil);
    for (let row = 0; row < 3; row++) {
      const fy = y + 29 + row * 23;
      line([[x+16,fy+2], [x+45,fy-3], [x+82,fy], [x+120,fy-3], [x+w-17,fy]], furrow, 3.2);
    }
    for (let i = 0; i < 9; i++) {
      oval(x+12+(i*43+index*18) % (w-24), y+10+(i*33+index*12) % (h-23), 2, 1.25, furrow, -.3);
    }
    box(x + 10, y + 9, 31, 22, 6, '#492f26');
    text(String(index + 1).padStart(2, '0'), x + 25.5, y + 20, 12, '#f6d5a9', CENTER);
    if (plot.crop) {
      art.crop(plot, x + w/2 + 4, y + 75, 1.12);
      if (ripe) {
        art.sparkle(x+135, y+42, 8, GOLD);
        art.sparkle(x+146, y+32, 4, '#fff0ac');
      }
    } else if (!plot.trouble) {
      oval(x+w/2, y+55, 20, 13, '#754a37');
      line([[x+w/2-5,y+54],[x+w/2+5,y+54]], '#d49e70');
      line([[x+w/2,y+49],[x+w/2,y+59]], '#d49e70');
    }
    if (plot.trouble) art.trouble(plot.trouble, x + 146, y + 48);
    if (plot.moisture) {
      for (let i = 0; i < plot.moisture; i++) art.drop(x + w - 15 - i * 13, y + 20, .63);
    }
    const stage = plot.trouble ? (plot.trouble === 'weed' ? 'WEEDS' : 'PEST') :
      ripe ? 'READY' : plot.crop ? (plot.age ? 'GROWING' : 'SPROUT') : 'EMPTY';
    const stageTint = { WEEDS: '#ffc193', PEST: '#ffc193', READY: GOLD, GROWING: '#d8e9ac', SPROUT: '#bde3bd', EMPTY: '#ecd1b0' };
    box(x + 10, y + 82, 75, 22, 6, stageTint[stage]);
    text(stage, x + 47.5, y + 93, 11, '#3a4530', CENTER);
    if (plot.crop) {
      const count = CROPS[plot.crop].days;
      for (let i = 0; i < count; i++) {
        box(x + w - 12 - (count - i) * 13, y + 90, 9, 7, 2, i < plot.age ? '#e9db8b' : '#b77f59');
      }
    }

    if (ui.screen === 'play') {
      hits.push({ x, y, w, h, action: 'bed', value: index });
      if (active && ui.tool === 'water') art.wateringCan(x + w - 19, y + 62, .78, true, -.25);
    }
    if (ui.event?.index === index && age < 640) drawEffect(x + w / 2, y + 46, ui.event.kind, age);
  }

  function drawEffect(x, y, kind, age) {
    if (!['sow', 'water', 'harvest', 'clear'].includes(kind)) return;
    const t = age / 640;
    ctx.save();
    ctx.globalAlpha = 1 - t * .75;
    for (let i = 0; i < 6; i++) {
      const dx = (i - 2.5) * (10 + t * 12);
      const dy = i % 2 ? -15 - t * 25 : -1 - t * 21;
      if (kind === 'water') art.drop(x + dx, y + dy + t * 24, .65 + i % 2 * .2);
      else art.sparkle(x + dx, y + dy, 4 + i % 3 * 2, kind === 'sow' ? '#d3ed92' : '#fff0a1');
    }
    ctx.restore();
  }

  function seedPouch(state, season, ui) {
    panel(130, 245);
    text('Seed Pouch', RIGHT + 17, 157, 27, INK, SERIF);
    const stored = Object.keys(CROPS).filter(id => !season.seeds.includes(id))
      .reduce((sum, id) => sum + state.seeds[id], 0);
    text(stored ? stored + ' STORED SEEDS' : 'SELECT / BUY', RIGHT + 368, 160, 12, MUTED, END);
    const playing = ui.screen === 'play';
    season.seeds.forEach((id, slot) => {
      const crop = CROPS[id];
      const y = 179 + 54 * slot;
      const x = RIGHT + 13;
      const active = ui.tool === slot;
      box(x, y, 360, 48, 10, active ? '#f4d483' : '#efdfb7', active ? '#bc8645' : null, 2);
      box(x + 5, y + 9, 23, 28, 6, active ? '#604635' : '#d3c393');
      text(slot + 1, x + 16.5, y + 23, 15, active ? CREAM : INK, CENTER);
      art.produce(id, x + 53, y + 25, .85);
      text(crop.name, x + 78, y + 15, 16, INK);
      text(crop.days + ' nights  ·  sells ' + (crop.sale + (id === season.bonus ? BONUS : 0)), x + 78, y + 34, 13, MUTED);
      text('×' + state.seeds[id], x + 230, y + 24, 23, INK, CENTER);
      button(x + 257, y + 7, 96, 30, 'Buy  ' + crop.cost + '¢', playing ? 'buy' : null, slot, '#edc980', state.coins >= crop.cost);
      if (playing) hits.push({ x, y, w: 255, h: 48, action: slot });
    });
    text(CROPS[season.bonus].name + ' earns +' + BONUS + ' coins this season', RIGHT + 17, 358, 14, MUTED);
  }

  function harvestBasket(world, season, ui) {
    const state = world.state;
    panel(389, 180);
    text('Harvest Basket', RIGHT + 17, 416, 27, INK, SERIF);
    const entries = [...new Set([...Object.keys(state.basket).filter(id => state.basket[id]), ...season.seeds])];
    const compact = entries.length > 4;
    const w = compact ? Math.floor(360 / entries.length) : 91;
    entries.forEach((id, i) => {
      const x = RIGHT + 13 + i * w;
      box(x, 437, w - 6, 56, 9, '#efdfb7');
      if (!compact) {
        art.produce(id, x + 26, 465, .8);
        text(state.basket[id], x + w - 20, 466, 24, INK, END);
      } else {
        art.produce(id, x + (w - 6) / 2, 455, .57);
        text(state.basket[id], x + (w - 6) / 2, 479, 15, INK, CENTER);
      }
    });
    const value = world.basketValue();
    button(RIGHT + 13, 507, 360, 45, value ? 'SELL BASKET  + ' + value + '¢  [S]' : 'SELL BASKET  [S]',
      ui.screen === 'play' ? 'sell' : null, undefined, GOLD, Boolean(value));
  }

  function tools(state, ui) {
    box(34, 629, 813, 69, 15, '#38513c');
    box(34, 623, 813, 69, 15, DARK);
    const active = ui.tool === 'water';
    const playing = ui.screen === 'play';
    box(44, 633, 262, 49, 10, active ? '#d2efe0' : '#b9d9ce', active ? '#7be2da' : null, 2);
    art.wateringCan(95, 657, .88, true);
    text('WATER  [W]', 157, 648, 14, INK);
    text(state.water + ' / ' + WATER + ' fills', 157, 667, 15, INK);
    for (let i = 0; i < WATER; i++) box(247 + i * 7, 645, 5, 23, 2, i < state.water ? '#2796a1' : '#86b8af');
    box(316, 633, 161, 49, 10, ui.tool === 'harvest' ? GOLD : '#ecd7a9');
    art.sparkle(336, 657, 11, '#ad7449');
    text('HARVEST  [H]', 352, 657, 15, INK);
    if (playing) {
      hits.push({ x: 44, y: 633, w: 262, h: 49, action: 'water' });
      hits.push({ x: 316, y: 633, w: 161, h: 49, action: 'harvest' });
    }
    text('ARROWS + ENTER  ·  Tend bed', 495, 646, 14, CREAM);
    text('SPACE  Pause   /   R  Restart', 495, 668, 13, '#c2dbbf');
    button(765, 642, 71, 29, ui.muted ? 'Mute ✓' : 'Sound', 'mute', undefined, AQUA);
    panel(582, 110);
    const lastDay = state.season === SEASONS.length - 1 && state.day === DAYS;
    button(RIGHT + 13, 595, 360, 48, lastDay ? 'FINISH YEAR  [N]' : 'END DAY  [N]', playing ? 'day' : null, undefined, GOLD, playing);
    text(lastDay ? 'The market sells your remaining basket.' : 'Moist beds grow overnight. Your can refills.',
      RIGHT + 193, 663, 14, MUTED, CENTER);
  }

  function draw(world, ui, age) {
    const state = world.state;
    const season = SEASONS[state.season];
    hits.length = 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = DARK;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    landscape(season);
    masthead(state, season);
    gardenHeading(state, season, ui);
    state.plots.forEach((plot, index) => drawPlot(plot, index, ui, age));
    seedPouch(state, season, ui);
    harvestBasket(world, season, ui);
    tools(state, ui);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, hit };
}
