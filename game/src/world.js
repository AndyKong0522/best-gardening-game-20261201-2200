import { BONUS, COLS, CROPS, DAYS, ROWS, SEASONS, START_COINS, WATER } from './config.js';
import { createRandom } from './random.js';

const stock = () => Object.fromEntries(Object.keys(CROPS).map(id => [id, 0]));
const bed = (crop = null, age = 0, moisture = 0) => ({ crop, age, moisture, trouble: null });
export const ready = plot => plot.crop !== null && plot.age >= CROPS[plot.crop].days;
export const marketPrice = (id, season) => CROPS[id].sale + (id === season.bonus ? BONUS : 0);

export function createWorld(seed) {
  const state = {};
  let random;

  function reset() {
    random = createRandom(seed);
    Object.assign(state, {
      day: 1, season: 0, coins: START_COINS, score: 0, water: WATER, harvested: 0, cleared: 0,
      seeds: { ...stock(), pea: 3, carrot: 2, berry: 1 },
      basket: stock(), over: false,
      plots: Array.from({ length: COLS * ROWS }, () => bed()),
    });
    // A few inherited plants introduce all three stages on the first morning.
    const starters = [
      [0, 'carrot', 3, 0], [1, 'pea', 0, 1], [2, 'berry', 2, 0],
      [4, 'pea', 1, 0], [5, 'carrot', 1, 2], [7, 'berry', 4, 0],
      [8, 'carrot', 0, 0], [10, 'pea', 2, 0], [11, 'berry', 1, 1],
    ];
    for (const [index, crop, age, moisture] of starters) state.plots[index] = bed(crop, age, moisture);
  }

  const report = (text, kind = 'note') => ({ text, kind });

  function tend(index, tool) {
    const plot = state.plots[index];
    if (state.over || !plot) return report('The garden is resting.');
    if (tool === 'harvest') {
      if (plot.trouble) {
        const trouble = plot.trouble;
        plot.trouble = null;
        state.score += 3;
        state.cleared++;
        return report(trouble === 'weed' ? 'Weeds pulled. +3 score' : 'Pest lifted. +3 score', 'clear');
      }
      if (!ready(plot)) return report(plot.crop ? 'Give this crop more growing days.' : 'This bed is empty.');
      const crop = plot.crop;
      state.basket[crop]++;
      state.harvested++;
      state.score += CROPS[crop].sale;
      Object.assign(plot, bed(null, 0, plot.moisture));
      return report(CROPS[crop].name + ' picked. +1 in basket', 'harvest');
    }
    if (tool === 'water') {
      if (plot.moisture >= 2) return report('The soil is already soaked.');
      if (!state.water) return report('Can empty. It refills tomorrow.');
      state.water--;
      plot.moisture = 2;
      return report('Soaked for two nights.', 'water');
    }
    const crop = SEASONS[state.season].seeds[tool];
    if (plot.trouble) return report('Use Harvest to clear this bed first.');
    if (plot.crop) return report('Find an empty bed to sow.');
    if (!state.seeds[crop]) return report('Buy more seeds at the market.');
    state.seeds[crop]--;
    plot.crop = crop;
    return report(CROPS[crop].name + ' sown. Water before nightfall.', 'sow');
  }

  function buy(slot) {
    if (state.over) return report('The market is closed.');
    const id = SEASONS[state.season].seeds[slot];
    const crop = CROPS[id];
    if (crop.cost > state.coins) return report('You need more coins.');
    state.coins -= crop.cost;
    state.seeds[id]++;
    return report('Bought one ' + crop.name + ' seed.', 'trade');
  }

  function basketValue() {
    return Object.entries(state.basket).reduce((total, [id, count]) =>
      total + count * marketPrice(id, SEASONS[state.season]), 0);
  }

  function sell() {
    const value = basketValue();
    if (state.over || !value) return report('Harvest ripe crops to fill your basket.');
    state.coins += value;
    state.score += value;
    state.basket = stock();
    return report('Basket sold. +' + value + ' coins and score', 'trade');
  }

  function addTrouble(type, candidates) {
    if (candidates.length) candidates[Math.floor(random() * candidates.length)].trouble = type;
  }

  function nextDay() {
    if (state.over) return report('The garden is resting.');
    if (state.day === DAYS && state.season === SEASONS.length - 1) {
      if (basketValue()) sell();
      state.over = true;
      return report('Year complete. Final score ' + state.score, 'finish');
    }

    const rain = state.day === SEASONS[state.season].rain;
    let grew = 0;
    for (const plot of state.plots) {
      if (rain) plot.moisture = 2;
      if (plot.crop && !ready(plot) && !plot.trouble && plot.moisture) {
        plot.age++;
        grew++;
      }
      plot.moisture = Math.max(0, plot.moisture - 1);
    }
    const newSeason = state.day === DAYS;
    if (newSeason) {
      state.season++;
      state.day = 1;
      for (const id of SEASONS[state.season].seeds) state.seeds[id]++;
    } else {
      state.day++;
    }
    state.water = WATER;
    if (state.day === 2 || state.day === 5) {
      addTrouble('weed', state.plots.filter(plot => !plot.crop && !plot.trouble));
    }
    if (state.day === 4 || (state.season > 0 && state.day === 6)) {
      addTrouble('pest', state.plots.filter(plot => plot.crop && !plot.trouble));
    }
    if (newSeason) return report(SEASONS[state.season].name + ' market open. Three new seeds in stock.', 'day');
    const weather = rain ? 'Rain soaked the beds. ' : '';
    return report(weather + grew + ' crops grew overnight. Can refilled.', 'day');
  }

  reset();
  return { state, reset, tend, buy, sell, basketValue, nextDay };
}
