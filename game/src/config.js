export const FIELD = { width: 1280, height: 720 };
export const COLS = 4;
export const ROWS = 3;
export const DAYS = 6;
export const WATER = 7;

export const CROPS = {
  pea:     { name: 'Snap Pea',    days: 2, cost: 2, sale:  5, color: '#9cce43', shade: '#52782a' },
  carrot:  { name: 'Carrot',      days: 3, cost: 3, sale:  9, color: '#ff913c', shade: '#c74a29' },
  berry:   { name: 'Strawberry',  days: 4, cost: 5, sale: 15, color: '#ff5778', shade: '#b92e55' },
  tomato:  { name: 'Tomato',      days: 2, cost: 4, sale: 11, color: '#ff5948', shade: '#b82f32' },
  melon:   { name: 'Sugar Melon', days: 4, cost: 6, sale: 19, color: '#84b956', shade: '#396946' },
  turnip:  { name: 'Turnip',      days: 2, cost: 2, sale:  5, color: '#eee6dd', shade: '#a578a1' },
  pumpkin: { name: 'Pumpkin',     days: 4, cost: 5, sale: 18, color: '#ffb441', shade: '#d6642a' },
  kale:    { name: 'Ruffle Kale', days: 4, cost: 5, sale: 16, color: '#73b990', shade: '#286853' },
  leek:    { name: 'Snow Leek',   days: 3, cost: 3, sale:  7, color: '#e8e9b6', shade: '#668d5a' },
};

export const SEASONS = [
  { name: 'Spring', seeds: ['pea', 'carrot', 'berry'],   land: '#a4cc67', light: '#bde184', accent: '#bedb79', path: '#e5c58b', bonus: 'berry', rain: 3 },
  { name: 'Summer', seeds: ['carrot', 'tomato', 'melon'], land: '#88bc60', light: '#acd36b', accent: '#ffd174', path: '#edca82', bonus: 'melon', rain: 4 },
  { name: 'Autumn', seeds: ['turnip', 'carrot', 'pumpkin'], land: '#c69c4d', light: '#e1bf68', accent: '#ffba79', path: '#eec491', bonus: 'pumpkin', rain: 3 },
  { name: 'Winter', seeds: ['turnip', 'leek', 'kale'], land: '#a7c9c9', light: '#c9e0d9', accent: '#b9e3ed', path: '#d9c9aa', bonus: 'leek', rain: 2 },
];

export const BEDS = { x: 55, y: 215, width: 182, height: 114, gapX: 17, gapY: 16 };
export const PANEL_X = 860;
export const BONUS = 3;
export const START_COINS = 12;
