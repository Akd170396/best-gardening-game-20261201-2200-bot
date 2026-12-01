// config.js — semua tuning Kebun Ceria: tanaman, musim, cuaca, dan ekonomi.
// Satu-satunya tempat angka-angka permainan tinggal, supaya penyeimbangannya
// mudah diubah tanpa menyentuh logika di file lain.

export const GRID_COLS = 5;
export const GRID_ROWS = 4;

export const SEASONS = [
  { id: 'spring', name: 'Semi', color: '#7ec850', light: '#eafbe0', days: 10 },
  { id: 'summer', name: 'Panas', color: '#f2b705', light: '#fff3c4', days: 10 },
  { id: 'autumn', name: 'Gugur', color: '#e07b39', light: '#ffe8d6', days: 10 },
  { id: 'winter', name: 'Dingin', color: '#7fb3d5', light: '#e3f0f8', days: 10 },
];
export const DAYS_PER_YEAR = 40;

// days = hari penuh yang dibutuhkan pada kecepatan normal (tanah lembap, musim netral).
// sell = koin saat panen. cost = koin per benih. fav = musim favorit (tumbuh 1,5x).
export const CROPS = [
  { id: 'tomat',    name: 'Tomat',          days: 3, cost: 4,  sell: 12, fav: ['spring', 'summer'], leaf: '#3f9e3f', fruit: '#e23b2e', seed: '#f4d35e' },
  { id: 'wortel',   name: 'Wortel',         days: 2, cost: 3,  sell: 9,  fav: ['spring', 'autumn'], leaf: '#4caf50', fruit: '#ff7f2a', seed: '#ffd166' },
  { id: 'jagung',   name: 'Jagung',         days: 4, cost: 6,  sell: 20, fav: ['summer'],           leaf: '#58a83c', fruit: '#ffd23f', seed: '#f7ede2' },
  { id: 'stroberi', name: 'Stroberi',       days: 4, cost: 8,  sell: 24, fav: ['spring', 'summer'], leaf: '#2e8b57', fruit: '#ff2e63', seed: '#ff8fab' },
  { id: 'labu',     name: 'Labu',           days: 5, cost: 10, sell: 32, fav: ['autumn'],           leaf: '#2f7d32', fruit: '#ff8c1a', seed: '#ffe0b2' },
  { id: 'bunga',    name: 'Bunga Matahari', days: 3, cost: 5,  sell: 15, fav: ['summer', 'autumn'], leaf: '#3e7d32', fruit: '#ffc300', seed: '#8d6e63' },
];

export const WEATHER = [
  { id: 'sunny',  name: 'Cerah',  chance: 0.55, rain: false },
  { id: 'cloudy', name: 'Berawan', chance: 0.25, rain: false },
  { id: 'rain',   name: 'Hujan',  chance: 0.20, rain: true },
];

export const START_COINS = 40;
export const START_SEEDS = { tomat: 3, wortel: 3, jagung: 1, stroberi: 1, labu: 0, bunga: 2 };
export const WATER_MAX = 100;
export const WATER_DRY_LINE = 40;   // di bawah ini tanaman tumbuh lambat
export const WATER_DAILY_LOSS = 35;
export const GROWTH_PER_DAY = 10;   // poin tumbuh per hari penuh
export const WEED_CHANCE = 0.12;    // peluang petak kosong ditumbuhi gulma per hari
export const PEST_CHANCE = 0.08;    // peluang tanaman kena hama per hari
export const LEVEL_HARVESTS = 5;    // panen per naik level
export const LEVEL_BONUS = 20;      // koin bonus tiap naik level

export function seasonTarget(seasonIndex) {
  return 60 + seasonIndex * 40; // target koin yang diraih dalam satu musim
}

export function seasonOf(day) {
  const idx = Math.floor(((day - 1) % DAYS_PER_YEAR) / 10);
  return SEASONS[idx];
}

export function seasonIndexOf(day) {
  return Math.floor(((day - 1) % DAYS_PER_YEAR) / 10);
}

export function dayInSeason(day) {
  return ((day - 1) % 10) + 1;
}

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

/** Pengali tumbuh: 1,5 di musim favorit, 0,5 di musim dingin (kecuali wortel & labu), 1,0 sisanya. */
export function seasonMultiplier(crop, seasonId) {
  if (crop.fav.includes(seasonId)) return 1.5;
  if (seasonId === 'winter') return crop.id === 'wortel' || crop.id === 'labu' ? 0.75 : 0.5;
  return 1;
}
