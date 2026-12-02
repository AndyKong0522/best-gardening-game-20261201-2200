import { CAN_CAPACITY, MARKET_PREMIUM, SEASON_LENGTH, SIZE, calendar, varieties } from './almanac.js';
import { CanvasInk, NIGHT_GREEN } from './canvas-ink.js';
import { layout } from './garden-controls.js';
import { gardenIllustration } from './garden-illustration.js';
import { maturity } from './garden-ledger.js';

const FOREST = '#234337';
const PAPER = '#fff3d5';
const OLIVE = '#52664e';
const HONEY = '#ffd477';
const LINEN = '#efdfb7';
const BOOK = 'Georgia, serif';
const PANEL = { x: 860, w: 386 };
const PROMPTS = {
  title: ['Grow a year of good things.', 'Sow, soak and sell your way through four seasons.', 'START GARDEN [ENTER]'],
  paused: ['Garden paused', 'The beds can wait. Press Space to return.', 'RESUME [SPACE]'],
};
const STAGES = {
  EMPTY: '#ecd1b0', SPROUT: '#bde3bd', GROWING: '#d8e9ac',
  READY: HONEY, WEEDS: '#ffc193', PEST: '#ffc193',
};

function stageOf(bed, ripe) {
  if (bed.problem) return bed.problem === 'weed' ? 'WEEDS' : 'PEST';
  if (ripe) return 'READY';
  if (!bed.plant) return 'EMPTY';
  return bed.age === 0 ? 'SPROUT' : 'GROWING';
}

function forecast(garden) {
  const chapter = garden.chapter;
  if (garden.rainy) return ['Rain tonight', 'All beds get soaked'];
  if (garden.date < chapter.showers) return [`Next rain · Day ${chapter.showers}`, 'Water before sunset'];
  const following = calendar[garden.seasonIndex + 1];
  return following ? [`Next rain · Day ${following.showers}`, following.label]
    : ['Clear skies', 'Last stretch of the year'];
}

export class GardenView {
  constructor(canvas) {
    this.ink = new CanvasInk(canvas);
    this.art = gardenIllustration(this.ink);
  }

  draw(garden, display, elapsed) {
    this.ink.beginFrame();
    this.ground(garden.chapter);
    this.banner(garden);
    this.heading(garden, display);
    garden.beds.forEach((bed, index) => this.plot(bed, index, display, elapsed));
    this.market(garden, display.tool);
    this.inventory(garden);
    this.toolbar(garden, display);
    this.nightfall(garden, display.screen === 'play');
  }

  button(rect, label, { enabled = true, tint = HONEY } = {}) {
    const { x, y, w, h } = rect;
    this.ink.box(x, y + 3, w, h, enabled ? '#a67f4b' : '#d2bb93', 10);
    this.ink.box(x, y, w, h, enabled ? tint : '#e5d5b8', 10);
    this.ink.words(label, x + w / 2, y + h / 2, 15, enabled ? FOREST : '#6f6c58', 'center');
  }

  card(y, h, heading) {
    const { x, w } = PANEL;
    this.ink.box(x, y + 5, w, h, '#294b36', 20);
    this.ink.box(x, y, w, h, PAPER, 20);
    if (heading) this.ink.words(heading, x + 17, y + 27, 27, FOREST, 'left', BOOK);
  }

  banner(garden) {
    const ink = this.ink;
    ink.box(0, 0, SIZE.w, 116, NIGHT_GREEN);
    ink.box(0, 111, SIZE.w, 5, '#284b3b');
    this.art.sun(57, 52, 1.35);
    ink.words('SUNPATCH', 93, 47, 42, PAPER, 'left', BOOK);
    ink.words('A GARDEN THROUGH THE YEAR', 96, 81, 13, '#b8cdb5');
    const readouts = [
      ['SCORE', garden.points], ['COINS', garden.coins], ['YEAR DAY', garden.yearDay],
    ];
    readouts.forEach(([title, value], i) => {
      const x = 359 + i * 110;
      ink.box(x, 20, 98, 76, '#2c5146', 13);
      ink.words(title, x + 49, 39, 13, '#c3d7bc', 'center');
      ink.words(value, x + 49, 67, 30, i === 1 ? HONEY : PAPER, 'center');
    });
    this.calendarStrip(garden);
  }

  calendarStrip(garden) {
    const ink = this.ink;
    ink.words('SEASON CALENDAR', 705, 23, 13, '#c3d7bc');
    ink.words(`${garden.chapter.label}  /  Day ${garden.date} of ${SEASON_LENGTH}`, 1241, 23, 14, PAPER, 'right');
    calendar.forEach((chapter, season) => {
      const x = 704 + 137 * season;
      const active = season === garden.seasonIndex;
      ink.box(x, 38, 127, 57, active ? chapter.accent : '#2d5449', 10);
      ink.words(chapter.label, x + 63.5, 54, 15, active ? FOREST : '#e0ead2', 'center');
      for (let day = 1; day <= SEASON_LENGTH; day += 1) {
        const yearDay = season * SEASON_LENGTH + day;
        const today = yearDay === garden.yearDay;
        let shade = active ? '#edf2b6' : '#55776a';
        if (yearDay < garden.yearDay) shade = '#8aa35b';
        if (today) shade = FOREST;
        const cx = x + 17.5 + 18 * (day - 1);
        ink.box(cx - 7.5, 68, 15, 16, shade, 4);
        const wet = day === chapter.showers;
        if (today) ink.words(day, cx + (wet ? -2.5 : 0), 76, 10, PAPER, 'center');
        if (wet) this.art.droplet(cx + (today ? 4 : 0), 76, today ? 0.29 : 0.46,
          today ? '#9be6e5' : '#508991');
      }
    });
  }

  ground(chapter) {
    const ink = this.ink;
    const pen = ink.pen;
    ink.box(0, 116, SIZE.w, SIZE.h - 116, chapter.land);
    pen.save();
    pen.beginPath();
    pen.rect(0, 116, SIZE.w, SIZE.h - 116);
    pen.clip();
    for (let i = 0; i < 18; i += 1) {
      ink.oval((i * 151 + 56) % SIZE.w, 125 + i * 179 % 590, 64 + i * 3,
        20 + i % 7 * 3, chapter.light, -0.13);
    }
    for (let i = 0; i < 70; i += 1) {
      const x = (193 * i + 18) % SIZE.w;
      const y = 123 + 79 * i % 590;
      if (i % 4 === 0) this.art.flower(x, y, 0.67, i % 3 ? '#fff3c1' : '#f3ae75');
      else ink.line('#608d55', 1.4, [[x - 5, y + 2], [x - 2, y - 2], [x + 1, y + 2], [x + 4, y - 1]]);
    }
    pen.restore();
    ink.box(34, 198, 813, 415, '#627b45', 25);
    ink.box(34, 193, 813, 413, chapter.path, 25);
    ink.box(45, 205, 791, 392, null, 19, '#b38c55', 1.2);
    for (let i = 0; i < 43; i += 1) {
      ink.oval(51 + i * 101 % 779, 208 + i * 61 % 389, 2 + i % 5, 1.5, '#bc955e', -0.16);
    }
  }

  heading(garden, display) {
    const ink = this.ink;
    const { screen } = display;
    if (screen !== 'play') {
      const [title, subtitle, label] = screen === 'over'
        ? ['Game over · Year complete',
          `${garden.picked} crops picked · ${garden.cleared} troubles cleared · Final score ${garden.points}`,
          'GROW AGAIN [R]']
        : PROMPTS[screen];
      ink.words(title, 49, 142, screen === 'title' ? 36 : 33, FOREST, 'left', BOOK);
      ink.words(subtitle, 50, 173, 17, FOREST, 'left', undefined, layout.prompt.x - 64);
      this.button(layout.prompt, label);
      return;
    }

    ink.words(`${garden.chapter.label} Garden`, 49, 143, 34, FOREST, 'left', BOOK);
    ink.words(display.message, 50, 173, 17, FOREST, 'left', undefined, 570);
    ink.box(636, 130, 192, 48, '#e4edb9', 12);
    if (garden.rainy) this.art.droplet(657, 153, 0.85, '#48a8b4');
    else this.art.sun(657, 153, 0.64, '#ce8c48');
    const [title, subtitle] = forecast(garden);
    ink.words(title, 678, 147, 15, FOREST);
    ink.words(subtitle, 678, 165, 12, OLIVE);
  }

  soil(x, y, w, h, damp, focused, index) {
    const ink = this.ink;
    const ridge = damp ? '#805244' : '#af7351';
    ink.box(x, y + 4, w, h, '#805339', 12);
    ink.box(x, y, w, h, '#a16a45', 12, focused ? '#fff0a1' : '#b68157', focused ? 4 : 1.5);
    ink.box(x + 6, y + 6, w - 12, h - 12, damp ? '#684034' : '#925c43', 9);
    for (let row = 0; row < 3; row += 1) {
      const base = y + 30 + row * 23;
      const points = [0, 1, 2, 3, 4, 5].map(i => [x + 16 + i * (w - 32) / 5, base - (i * 3 + row) % 5]);
      ink.line(ridge, 3, points);
    }
    for (let grain = 0; grain < 10; grain += 1) {
      ink.oval(x + 12 + (grain * 47 + index * 19) % (w - 24),
        y + 10 + (grain * 31 + index * 13) % (h - 23), 2, 1.25, ridge, -0.3);
    }
  }

  plot(bed, index, display, elapsed) {
    const ink = this.ink;
    const { x, y, w, h } = layout.bed(index);
    const middle = x + w / 2;
    const focused = display.cursor === index;
    const ripe = maturity(bed);
    this.soil(x, y, w, h, bed.damp, focused, index);

    if (bed.plant) {
      this.art.plant(bed, ripe, middle + 4, y + 75);
      if (ripe) {
        this.art.glint(x + 135, y + 42, 8, HONEY);
        this.art.glint(x + 146, y + 32, 4, '#fff0ac');
      }
    } else if (!bed.problem) {
      ink.oval(middle, y + 55, 20, 13, '#754a37');
      ink.line('#d49e70', 1.4, [[middle - 5, y + 55], [middle + 5, y + 55]]);
      ink.line('#d49e70', 1.4, [[middle, y + 50], [middle, y + 60]]);
    }
    if (bed.problem) this.art.trouble(bed.problem, x + 146, y + 48);

    ink.box(x + 10, y + 9, 31, 22, '#492f26', 6);
    ink.words(String(index + 1).padStart(2, '0'), x + 25.5, y + 20, 12, '#f6d5a9', 'center');
    const label = stageOf(bed, ripe);
    ink.box(x + 10, y + 82, 75, 22, STAGES[label], 6);
    ink.words(label, x + 47.5, y + 93, 11, '#3a4530', 'center');
    for (let drop = 0; drop < bed.damp; drop += 1) {
      this.art.droplet(x + w - 15 - drop * 13, y + 20, 0.63);
    }
    if (bed.plant) {
      const nights = varieties[bed.plant].nights;
      for (let pip = 0; pip < nights; pip += 1) {
        ink.box(x + w - 12 - (nights - pip) * 13, y + 90, 9, 7, pip < bed.age ? '#e9db8b' : '#b77f59', 2);
      }
    }
    if (display.effect?.bed === index) this.art.feedback(middle, y + 46, display.effect.cue, elapsed);
    if (display.screen === 'play' && focused && display.tool === 'water') {
      this.art.can(x + w - 19, y + 62, 0.78, -0.25);
    }
  }

  market(garden, tool) {
    const ink = this.ink;
    const season = garden.chapter;
    this.card(130, 245, 'Seed Pouch');
    const stored = Object.entries(garden.pouch).reduce((count, [id, quantity]) =>
      count + (season.market.includes(id) ? 0 : quantity), 0);
    ink.words(stored ? `${stored} STORED SEEDS` : 'SELECT / BUY', 1228, 160, 12, OLIVE, 'right');
    season.market.forEach((id, slot) => {
      const { x, y, w, h } = layout.seedRow(slot);
      const marked = slot === tool;
      const crop = varieties[id];
      ink.box(x, y, w, h, marked ? '#f4d483' : LINEN, 10, marked ? '#bc8645' : undefined, 2);
      ink.box(x + 5, y + 9, 23, 28, marked ? '#604635' : '#d3c393', 6);
      ink.words(slot + 1, x + 16.5, y + 23, 15, marked ? PAPER : FOREST, 'center');
      this.art.produce(id, x + 53, y + 25, 0.85);
      ink.words(crop.label, x + 78, y + 15, 16, FOREST);
      ink.words(`${crop.nights} nights  ·  sells ${garden.quote(id)}`, x + 78, y + 34, 13, OLIVE);
      ink.words(`×${garden.pouch[id]}`, x + 230, y + 24, 23, FOREST, 'center');
      this.button(layout.seedPrice(slot), `Buy  ${crop.price}¢`, {
        enabled: garden.coins >= crop.price, tint: '#edc980',
      });
    });
    ink.words(`${varieties[season.featured].label} earns +${MARKET_PREMIUM} coins this season`,
      PANEL.x + 17, 358, 14, OLIVE);
  }

  inventory(garden) {
    const ink = this.ink;
    this.card(389, 180, 'Harvest Basket');
    const stocked = Object.keys(garden.basket).filter(id => garden.basket[id] > 0);
    const visible = [...new Set([...stocked, ...garden.chapter.market])];
    const tight = visible.length > 4;
    const cell = tight ? Math.floor(360 / visible.length) : 91;
    visible.forEach((id, i) => {
      const x = PANEL.x + 13 + i * cell;
      ink.box(x, 437, cell - 6, 56, LINEN, 9);
      if (tight) {
        const center = x + (cell - 6) / 2;
        this.art.produce(id, center, 454, 0.57);
        ink.words(garden.basket[id], center, 479, 15, FOREST, 'center');
      } else {
        this.art.produce(id, x + 26, 465, 0.8);
        ink.words(garden.basket[id], x + cell - 20, 466, 24, FOREST, 'right');
      }
    });
    const value = garden.basketTotal;
    this.button(layout.sell, value ? `SELL BASKET  + ${value}¢  [S]` : 'SELL BASKET  [S]', { enabled: value > 0 });
  }

  toolbar(garden, display) {
    const ink = this.ink;
    ink.box(34, 629, 813, 69, '#38513c', 15);
    ink.box(34, 623, 813, 69, NIGHT_GREEN, 15);
    const watering = display.tool === 'water';
    const water = layout.water;
    const harvest = layout.harvest;
    ink.box(water.x, water.y, water.w, water.h, watering ? '#d2efe0' : '#b9d9ce', 10,
      watering ? '#7be2da' : undefined, 2);
    this.art.can(95, 657, 0.88);
    ink.words('WATER  [W]', 157, 648, 14, FOREST);
    ink.words(`${garden.fills} / ${CAN_CAPACITY} fills`, 157, 667, 15, FOREST);
    for (let pip = 0; pip < CAN_CAPACITY; pip += 1) {
      ink.box(247 + 7 * pip, 645, 5, 23, pip < garden.fills ? '#2796a1' : '#86b8af', 2);
    }
    ink.box(harvest.x, harvest.y, harvest.w, harvest.h, display.tool === 'harvest' ? HONEY : '#ecd7a9', 10);
    this.art.glint(336, 657, 11, '#ad7449');
    ink.words('HARVEST  [H]', 352, 657, 15, FOREST);
    ink.words('ARROWS + ENTER · Tend bed', 495, 646, 14, PAPER);
    ink.words('SPACE Pause / R Restart', 495, 668, 13, '#c2dbbf');
    this.button(layout.sound, display.muted ? 'Mute ✓' : 'Sound', { tint: '#bde8dc' });
  }

  nightfall(garden, enabled) {
    this.card(582, 110);
    this.button(layout.day, garden.lastDate ? 'FINISH YEAR  [N]' : 'END DAY  [N]', { enabled });
    const hint = garden.lastDate ? 'The market sells your remaining basket.' : 'Moist beds grow overnight. Your can refills.';
    this.ink.words(hint, PANEL.x + PANEL.w / 2, 663, 14, OLIVE, 'center');
  }
}
