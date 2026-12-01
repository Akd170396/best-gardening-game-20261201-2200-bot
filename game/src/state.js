// state.js — bentuk dan pembuatan state permainan Kebun Ceria.
// State adalah data polos (JSON-able) supaya mudah disimpan dan mudah
// dibuat ulang untuk preset tangkapan layar (?shot=...).

import { GRID_COLS, GRID_ROWS, START_COINS, START_SEEDS, WATER_MAX, GROWTH_PER_DAY, cropById } from './config.js';

export function emptyPlot() {
  return { crop: null, progress: 0, water: WATER_MAX * 0.6, weed: false, pest: false };
}

export function newGame() {
  const plots = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) plots.push(emptyPlot());
  return {
    day: 1,
    coins: START_COINS,
    earned: 0,          // koin yang diraih musim ini (untuk target musim)
    earnedTotal: 0,
    harvests: 0,        // jumlah panen sepanjang permainan
    planted: 0,
    watered: 0,
    level: 1,
    seeds: { ...START_SEEDS },
    harvest: {},        // id tanaman -> jumlah hasil panen
    weather: 'sunny',
    plots,
    tool: 'seed',       // 'seed' | 'water' | 'harvest' | 'shovel'
    selectedCrop: 'tomat',
    cursor: { col: 0, row: 0 },
    message: 'Selamat datang di Kebun Ceria! Pilih benih, klik petak untuk menanam.',
    messageUntil: 0,
    started: false,     // false = layar judul
    help: false,
    muted: false,
    over: false,        // tahun pertama selesai
  };
}

/** Petak untuk preset tangkapan layar: tanaman pada tahap tertentu.
 *  Progres diukur dalam poin yang sama dengan logika tumbuh: satu hari penuh
 *  menambah GROWTH_PER_DAY poin, dan tanaman siap panen pada days*GROWTH_PER_DAY. */
export function demoPlot(crop, stage, water = 80) {
  // stage: 0 benih, 1 kecambah, 2 tumbuh, 3 dewasa, 4 siap panen
  const fracByStage = [0.05, 0.3, 0.65, 0.9, 1.0];
  const need = cropById(crop).days * GROWTH_PER_DAY;
  return { crop, progress: fracByStage[stage] * need, water, weed: false, pest: false };
}

export function saveGame(state) {
  try {
    const { started, help, ...rest } = state;
    localStorage.setItem('kebun-ceria-save', JSON.stringify(rest));
  } catch { /* penyimpanan tidak tersedia: permainan tetap jalan */ }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem('kebun-ceria-save');
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.plots)) return null;
    const fresh = newGame();
    return { ...fresh, ...data, started: false, help: false, message: 'Simpanan dimuat. Selamat berkebun kembali!' };
  } catch { return null; }
}

export function clearSave() {
  try { localStorage.removeItem('kebun-ceria-save'); } catch { /* abaikan */ }
}
