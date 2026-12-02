export const SIZE = { w: 1280, h: 720 };
const BED_WIDTH = 182;
const BED_HEIGHT = 114;
export const GRID = {
  x: 55, y: 215,
  w: BED_WIDTH, h: BED_HEIGHT,
  across: 4, down: 3,
  dx: BED_WIDTH + 17,
  dy: BED_HEIGHT + 16,
};
export const SEASON_LENGTH = 6;
export const CAN_CAPACITY = 7;
export const SATURATION = 2;
export const OPENING_COINS = 12;
export const MARKET_PREMIUM = 3;
export const CLEANUP_POINTS = 3;

function variety(label, nights, price, payout, color, shadow) {
  return { label, nights, price, payout, color, shadow };
}

export const varieties = {
  pea: variety('Snap Pea', 2, 2, 5, '#9cce43', '#52782a'),
  carrot: variety('Carrot', 3, 3, 9, '#ff913c', '#c74a29'),
  strawberry: variety('Strawberry', 4, 5, 15, '#ff5778', '#b92e55'),
  tomato: variety('Tomato', 2, 4, 11, '#ff5948', '#b82f32'),
  melon: variety('Sugar Melon', 4, 6, 19, '#84b956', '#396946'),
  turnip: variety('Turnip', 2, 2, 5, '#eee6dd', '#a578a1'),
  pumpkin: variety('Pumpkin', 4, 5, 18, '#ffb441', '#d6642a'),
  kale: variety('Ruffle Kale', 4, 5, 16, '#73b990', '#286853'),
  leek: variety('Snow Leek', 3, 3, 7, '#e8e9b6', '#668d5a'),
};

function chapter(label, market, featured, showers, land, light, accent, path) {
  return { label, market, featured, showers, land, light, accent, path };
}

export const calendar = [
  chapter('Spring', ['pea', 'carrot', 'strawberry'], 'strawberry', 3,
    '#a4cc67', '#bde184', '#bedb79', '#e5c58b'),
  chapter('Summer', ['carrot', 'tomato', 'melon'], 'melon', 4,
    '#88bc60', '#acd36b', '#ffd174', '#edca82'),
  chapter('Autumn', ['turnip', 'carrot', 'pumpkin'], 'pumpkin', 3,
    '#c69c4d', '#e1bf68', '#ffba79', '#eec491'),
  chapter('Winter', ['turnip', 'leek', 'kale'], 'leek', 2,
    '#a7c9c9', '#c9e0d9', '#b9e3ed', '#d9c9aa'),
];

export const openingSeeds = { pea: 3, carrot: 2, strawberry: 1 };
export const inheritedBeds = [
  ['carrot', 3, 0],
  ['pea', 0, 1],
  ['strawberry', 2, 0],
  [],
  ['pea', 1, 0],
  ['carrot', 1, 2],
  [],
  ['strawberry', 4, 0],
  ['carrot', 0, 0],
  [],
  ['pea', 2, 0],
  ['strawberry', 1, 1],
];
