// main.js — putaran utama Kebun Ceria: memuat state, menghubungkan input
// dan render, menjalankan aksi alat, dan memajukan hari.
// Preset ?shot=start|garden|water|harvest menyiapkan keadaan taman untuk
// tangkapan layar (dipakai pembuat game saja, lewat parameter URL).

import { CROPS, cropById, seasonOf, seasonTarget } from './config.js';
import { newGame, demoPlot, saveGame, loadGame, clearSave } from './state.js';
import { plantSeed, waterPlot, harvestPlot, shovelPlot, advanceDay, buySeed } from './plants.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { sfx, setMuted } from './audio.js';
import { plotAt } from './layout.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

let state = loadGame() || newGame();
let hover = null;
let rngState = 1234567;

function rng() {
  // Mulberry32: acak deterministik untuk preset tangkapan layar.
  rngState |= 0; rngState = (rngState + 0x6d2b79f5) | 0;
  let t = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function say(msg, silent = false) {
  state.message = msg;
  state.messageUntil = performance.now() + 6000;
  statusEl.textContent = msg;
  if (!silent) console.log('[Kebun Ceria]', msg);
}

function applyTool(index) {
  if (!state.started || state.over) return;
  const plot = state.plots[index];
  let msg;
  if (state.tool === 'seed') { msg = plantSeed(state, index); sfx.plant(); }
  else if (state.tool === 'water') { msg = waterPlot(state, index); sfx.water(); }
  else if (state.tool === 'harvest') {
    const before = state.coins;
    msg = harvestPlot(state, index);
    if (state.coins > before) sfx.harvest(); else sfx.error();
  } else { msg = shovelPlot(state, index); sfx.click(); }
  if (msg.startsWith('Koin tidak') || msg.includes('belum siap') || msg.includes('sudah ditanami') || msg.includes('habis')) sfx.error();
  say(msg);
  saveGame(state);
}

function endDay() {
  if (!state.started || state.over) return;
  const weather = advanceDay(state, rng);
  sfx.day();
  const season = seasonOf(state.day);
  let msg = `Hari ${state.day} — Musim ${season.name}. Cuaca: ${weather.id === 'rain' ? 'Hujan, semua petak tersiram!' : weather.id === 'cloudy' ? 'Berawan.' : 'Cerah.'}`;
  if (state.day > 40) {
    state.over = true;
    msg = 'Satu tahun penuh berlalu! Lihat hasil kebunmu.';
    sfx.level();
  }
  say(msg);
  saveGame(state);
}

const api = {
  state: () => state,
  onHover: (x, y) => {
    const hit = plotAt(x, y);
    if (hit) {
      state.cursor = { col: hit.col, row: hit.row };
      hover = { x, y, col: hit.col, row: hit.row };
    } else {
      hover = { x, y, col: -1, row: -1 };
    }
  },
  startGame: () => { state.started = true; sfx.click(); say('Pilih benih di toko, lalu klik petak untuk menanam!'); },
  applyTool,
  applyToolAtCursor: () => applyTool(state.cursor.row * 5 + state.cursor.col),
  moveCursor: (dir) => {
    if (dir === 'up') state.cursor.row = Math.max(0, state.cursor.row - 1);
    if (dir === 'down') state.cursor.row = Math.min(3, state.cursor.row + 1);
    if (dir === 'left') state.cursor.col = Math.max(0, state.cursor.col - 1);
    if (dir === 'right') state.cursor.col = Math.min(4, state.cursor.col + 1);
  },
  selectCrop: (id) => {
    const crop = cropById(id);
    state.selectedCrop = id;
    state.tool = 'seed';
    sfx.click();
    // Klik kedua pada baris yang sama = beli satu benih.
    say(`${crop.name} dipilih. Klik petak untuk menanam; tekan B untuk membeli satu benih lagi.`);
  },
  selectTool: (id) => { state.tool = id; sfx.click(); say(`Alat: ${id === 'seed' ? 'Benih' : id === 'water' ? 'Siram — klik petak untuk menyiram' : id === 'harvest' ? 'Panen — klik tanaman siap panen' : 'Cangkul — bersihkan gulma & hama'}.`); },
  endDay,
  toggleHelp: (open) => { state.help = open; sfx.click(); },
  toggleSound: () => { state.muted = !state.muted; setMuted(state.muted); say(state.muted ? 'Suara dimatikan.' : 'Suara dinyalakan.'); },
  newGame: () => { clearSave(); state = newGame(); state.started = true; say('Kebun baru dimulai! Semoga panen melimpah.'); },
  buySeed,
};

attachInput(canvas, api);

// Beli benih: klik baris benih sambil menahan Shift, atau tombol B di keyboard.
window.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 'b' && state.started && !state.help && !state.over) {
    const msg = buySeed(state, state.selectedCrop);
    if (msg.startsWith('Beli')) sfx.coin(); else sfx.error();
    say(msg);
    saveGame(state);
  }
});

/** Preset tangkapan layar: ?shot=start|garden|water|harvest */
function applyShotPreset() {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (!shot) return;
  const seed = parseInt(params.get('seed') || '1', 10);
  rngState = 1000 + seed * 77;
  state.started = true;
  if (shot === 'start') {
    state.started = false;
    return;
  }
  if (shot === 'garden') {
    // Kebun di tengah musim semi: tanaman di semua tahap tumbuh.
    state.day = 6;
    state.coins = 86;
    state.earned = 34;
    state.earnedTotal = 34;
    state.harvests = 4;
    state.seeds = { tomat: 4, wortel: 2, jagung: 2, stroberi: 3, labu: 1, bunga: 2 };
    state.harvest = { tomat: 2, wortel: 2 };
    const demo = [
      ['tomat', 4], ['wortel', 3], ['jagung', 2], ['stroberi', 1], ['bunga', 0],
      ['tomat', 2], ['labu', 1], ['stroberi', 4], ['wortel', 4], ['jagung', 3],
      ['bunga', 3], ['tomat', 1], ['wortel', 2], ['labu', 4], ['stroberi', 2],
      ['jagung', 1], ['tomat', 3], ['bunga', 4], ['wortel', 0], ['stroberi', 3],
    ];
    state.plots = demo.map(([crop, stage]) => demoPlot(crop, stage, 55 + Math.floor(rng() * 45)));
    state.plots[4].weed = true;
    state.plots[4].crop = null;
    state.tool = 'seed';
    state.selectedCrop = 'stroberi';
    state.cursor = { col: 2, row: 1 };
    say('Musim Semi, hari ke-6. Tanaman tumbuh di semua tahap — panen yang sudah berbuah!');
    return;
  }
  if (shot === 'water') {
    // Gembor di tangan, menyiram petak tomat yang sedang tumbuh.
    state.day = 9;
    state.coins = 58;
    state.earned = 52;
    state.earnedTotal = 52;
    state.harvests = 6;
    state.seeds = { tomat: 2, wortel: 4, jagung: 1, stroberi: 2, labu: 2, bunga: 3 };
    state.harvest = { tomat: 3, wortel: 2, stroberi: 1 };
    const demo = [
      ['tomat', 2], ['wortel', 4], ['jagung', 3], ['stroberi', 2], ['bunga', 1],
      ['tomat', 3], ['labu', 2], ['stroberi', 3], ['wortel', 1], ['jagung', 4],
      ['bunga', 2], ['tomat', 4], ['wortel', 3], ['labu', 1], ['stroberi', 4],
      ['jagung', 2], ['tomat', 1], ['bunga', 3], ['wortel', 2], ['stroberi', 1],
    ];
    state.plots = demo.map(([crop, stage]) => demoPlot(crop, stage, stage >= 2 ? 35 : 80));
    state.tool = 'water';
    state.cursor = { col: 0, row: 0 };
    hover = { x: 264 + 74, y: 92 + 66, col: 0, row: 0 };
    say('Gembor di tangan! Siram petak yang kering supaya tanaman tumbuh cepat.');
    return;
  }
  if (shot === 'harvest') {
    // Hari panen raya di musim panas: banyak tanaman siap panen.
    state.day = 14;
    state.coins = 132;
    state.earned = 88;
    state.earnedTotal = 88;
    state.harvests = 11;
    state.level = 3;
    state.seeds = { tomat: 5, wortel: 3, jagung: 2, stroberi: 4, labu: 1, bunga: 2 };
    state.harvest = { tomat: 5, wortel: 3, jagung: 2, stroberi: 1 };
    const demo = [
      ['tomat', 4], ['wortel', 4], ['jagung', 4], ['stroberi', 4], ['bunga', 4],
      ['tomat', 4], ['labu', 3], ['stroberi', 4], ['wortel', 4], ['jagung', 3],
      ['bunga', 4], ['tomat', 3], ['wortel', 4], ['labu', 4], ['stroberi', 2],
      ['jagung', 4], ['tomat', 4], ['bunga', 2], ['wortel', 3], ['stroberi', 4],
    ];
    state.plots = demo.map(([crop, stage]) => demoPlot(crop, stage, 90));
    state.tool = 'harvest';
    state.cursor = { col: 1, row: 0 };
    say('Panen raya! 12 tanaman siap dipetik — klik untuk mengumpulkan koin.');
  }
}

applyShotPreset();

function frame() {
  draw(ctx, state, hover);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Tanda untuk alat tangkapan layar: game sudah dirender satu frame.
window.__kebunCeriaReady = true;
