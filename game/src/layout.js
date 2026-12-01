// layout.js — geometri layar 1280x800. Satu sumber kebenaran untuk
// posisi panel, petak kebun, dan tombol; dipakai render dan input bersama.

export const W = 1280;
export const H = 800;

export const TOP_BAR = { x: 0, y: 0, w: 1280, h: 64 };
export const LEFT_PANEL = { x: 0, y: 64, w: 244, h: 736 };
export const RIGHT_PANEL = { x: 1036, y: 64, w: 244, h: 736 };
export const BOTTOM_BAR = { x: 244, y: 668, w: 792, h: 132 };

export const GARDEN = { x: 264, y: 92, cols: 5, rows: 4, cw: 148, ch: 132, gap: 10 };

export function plotRect(col, row) {
  return {
    x: GARDEN.x + col * (GARDEN.cw + GARDEN.gap),
    y: GARDEN.y + row * (GARDEN.ch + GARDEN.gap),
    w: GARDEN.cw,
    h: GARDEN.ch,
  };
}

export function plotAt(px, py) {
  for (let row = 0; row < GARDEN.rows; row++) {
    for (let col = 0; col < GARDEN.cols; col++) {
      const r = plotRect(col, row);
      if (px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h) return { col, row, index: row * GARDEN.cols + col };
    }
  }
  return null;
}

export function inRect(px, py, r) {
  return px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h;
}

// Daftar benih di panel kiri: satu baris per tanaman.
export function seedRowRect(i) {
  return { x: 12, y: 150 + i * 62, w: 220, h: 56 };
}

// Tombol alat di panel kiri.
export function toolButtonRect(i) {
  return { x: 12 + (i % 2) * 112, y: 540 + Math.floor(i / 2) * 52, w: 106, h: 44 };
}
export const TOOLS = [
  { id: 'seed', name: 'Benih', key: '1' },
  { id: 'water', name: 'Siram', key: 'W' },
  { id: 'harvest', name: 'Panen', key: 'H' },
  { id: 'shovel', name: 'Cangkul', key: 'C' },
];

export const END_DAY_BTN = { x: 264, y: 700, w: 200, h: 56 };
export const HELP_BTN = { x: 480, y: 700, w: 150, h: 56 };
export const SOUND_BTN = { x: 646, y: 700, w: 150, h: 56 };
export const NEW_BTN = { x: 812, y: 700, w: 150, h: 56 };
export const START_BTN = { x: 490, y: 560, w: 300, h: 64 };
export const HELP_CLOSE_BTN = { x: 540, y: 620, w: 200, h: 52 };
