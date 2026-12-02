import {
  calendar, varieties, inheritedBeds, openingSeeds, CAN_CAPACITY, CLEANUP_POINTS,
  MARKET_PREMIUM, OPENING_COINS, SATURATION, SEASON_LENGTH,
} from './almanac.js';
import { SeedStream } from './seed-stream.js';

const emptyStock = () => Object.fromEntries(Object.keys(varieties).map(key => [key, 0]));
const notice = (message, cue) => ({ message, cue });
const resting = () => notice('The garden is resting.');

export function maturity(bed) {
  return bed.plant !== null && bed.age >= varieties[bed.plant].nights;
}

export class GardenLedger {
  constructor(seed) {
    this.seasonIndex = 0;
    this.date = 1;
    this.fills = CAN_CAPACITY;
    this.coins = OPENING_COINS;
    this.points = 0;
    this.picked = 0;
    this.cleared = 0;
    this.complete = false;
    this.pouch = Object.assign(emptyStock(), openingSeeds);
    this.basket = emptyStock();
    this.beds = inheritedBeds.map(([plant = null, age = 0, damp = 0]) => ({
      plant, age, damp, problem: null,
    }));
    this.stream = new SeedStream(seed);
  }

  get chapter() {
    return calendar[this.seasonIndex];
  }

  get yearDay() {
    return this.seasonIndex * SEASON_LENGTH + this.date;
  }

  get lastDate() {
    return this.yearDay === calendar.length * SEASON_LENGTH;
  }

  get rainy() {
    return this.date === this.chapter.showers;
  }

  quote(plant) {
    const premium = plant === this.chapter.featured ? MARKET_PREMIUM : 0;
    return varieties[plant].payout + premium;
  }

  get basketTotal() {
    let coins = 0;
    for (const [plant, units] of Object.entries(this.basket)) coins += units * this.quote(plant);
    return coins;
  }

  tend(number, implement) {
    const bed = this.beds[number];
    if (!bed || this.complete) return resting();
    switch (implement) {
      case 'water': return this.irrigate(bed);
      case 'harvest': return this.pickBed(bed);
      default: return this.sowBed(bed, this.chapter.market[implement]);
    }
  }

  irrigate(bed) {
    if (bed.damp >= SATURATION) return notice('The soil is already soaked.');
    if (this.fills < 1) return notice('Can empty. It refills tomorrow.');
    bed.damp = SATURATION;
    this.fills -= 1;
    return notice('Soaked for two nights.', 'water');
  }

  sowBed(bed, plant) {
    if (bed.problem) return notice('Use Harvest to clear this bed first.');
    if (bed.plant) return notice('Find an empty bed to sow.');
    if (!this.pouch[plant]) return notice('Buy more seeds at the market.');
    this.pouch[plant] -= 1;
    bed.plant = plant;
    bed.age = 0;
    return notice(`${varieties[plant].label} sown. Water before nightfall.`, 'sow');
  }

  pickBed(bed) {
    if (bed.problem) {
      const message = bed.problem === 'weed' ? 'Weeds pulled. +3 score' : 'Pest lifted. +3 score';
      this.points += CLEANUP_POINTS;
      this.cleared += 1;
      bed.problem = null;
      return notice(message, 'clear');
    }
    const plant = bed.plant;
    if (!plant) return notice('This bed is empty.');
    if (!maturity(bed)) return notice('Give this crop more growing days.');

    const crop = varieties[plant];
    this.basket[plant] += 1;
    this.picked += 1;
    this.points += crop.payout;
    bed.plant = null;
    bed.age = 0;
    return notice(`${crop.label} picked. +1 in basket`, 'harvest');
  }

  buy(slot) {
    if (this.complete) return notice('The market is closed.');
    const plant = this.chapter.market[slot];
    if (plant === undefined) return notice('Select a seed with 1, 2, or 3 before buying.');
    const crop = varieties[plant];
    if (this.coins < crop.price) return notice('You need more coins.');
    this.coins -= crop.price;
    this.pouch[plant] += 1;
    return notice(`Bought one ${crop.label} seed.`, 'trade');
  }

  sell() {
    const value = this.basketTotal;
    if (this.complete || value === 0) return notice('Harvest ripe crops to fill your basket.');
    this.#settleBasket(value);
    return notice(`Basket sold. +${value} coins and score`, 'trade');
  }

  #settleBasket(value) {
    this.coins += value;
    this.points += value;
    this.basket = emptyStock();
  }

  growOvernight(rain) {
    let count = 0;
    for (const bed of this.beds) {
      if (rain) bed.damp = SATURATION;
      if (bed.damp === 0) continue;
      if (bed.plant && !bed.problem && !maturity(bed)) {
        bed.age += 1;
        count += 1;
      }
      bed.damp -= 1;
    }
    this.fills = CAN_CAPACITY;
    return count;
  }

  placeProblem() {
    let problem;
    switch (this.date) {
      case 2:
      case 5: problem = 'weed'; break;
      case 4: problem = 'pest'; break;
      case 6: if (this.seasonIndex > 0) problem = 'pest'; break;
    }
    if (!problem) return;
    const wantsPlant = problem === 'pest';
    const options = this.beds.filter(bed => !bed.problem && Boolean(bed.plant) === wantsPlant);
    const chosen = this.stream.pick(options);
    if (chosen) chosen.problem = problem;
  }

  nextDay() {
    if (this.complete) return resting();
    if (this.lastDate) {
      const remainingValue = this.basketTotal;
      if (remainingValue > 0) this.#settleBasket(remainingValue);
      this.complete = true;
      return notice(`Year complete. Final score ${this.points}`, 'finish');
    }

    const rain = this.rainy;
    const grew = this.growOvernight(rain);
    if (this.date === SEASON_LENGTH) {
      this.seasonIndex += 1;
      this.date = 1;
      for (const plant of this.chapter.market) this.pouch[plant] += 1;
      return notice(`${this.chapter.label} market open. Three new seeds in stock.`, 'day');
    }

    this.date += 1;
    this.placeProblem();
    const overnight = `${grew} crops grew overnight. Can refilled.`;
    return notice(rain ? `Rain soaked the beds. ${overnight}` : overnight, 'day');
  }
}
