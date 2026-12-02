const RANGE = 2 ** 32;

export function chooseSeed(parameter) {
  if (parameter !== null && /^[+-]?\d+$/.test(parameter)) {
    const candidate = Number(parameter);
    if (Number.isSafeInteger(candidate)) return candidate;
  }
  return Math.trunc(Math.random() * RANGE);
}

export class SeedStream {
  #word;

  constructor(seed) {
    this.#word = seed >>> 0;
  }

  fraction() {
    // Keep the original sequence so a seed also preserves the staged trouble.
    this.#word = (this.#word + 0x6d2b79f5) >>> 0;
    const word = this.#word;
    const mixed = Math.imul(word | 1, word ^ (word >>> 15));
    const folded = mixed ^ (mixed + Math.imul(mixed | 61, mixed ^ (mixed >>> 7)));
    return ((folded ^ (folded >>> 14)) >>> 0) / RANGE;
  }

  pick(list) {
    if (list.length === 0) return undefined;
    return list[Math.trunc(list.length * this.fraction())];
  }
}
