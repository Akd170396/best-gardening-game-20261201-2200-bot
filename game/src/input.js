// input.js — mouse dan keyboard. Mengubah klik/ketikan menjadi aksi permainan
// (tanam, siram, panen, cangkul, beli benih, akhiri hari) lewat callback yang
// disediakan main.js. Tidak menggambar apa pun.

import { plotAt, inRect, seedRowRect, toolButtonRect, TOOLS, END_DAY_BTN, HELP_BTN, SOUND_BTN, NEW_BTN, START_BTN, HELP_CLOSE_BTN, W, H } from './layout.js';
import { CROPS } from './config.js';

export function attachInput(canvas, api) {
  function toGame(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toGame(e);
    api.onHover(p.x, p.y);
  });

  canvas.addEventListener('click', (e) => {
    const p = toGame(e);
    handleClick(p.x, p.y);
  });

  function handleClick(px, py) {
    const s = api.state();
    if (!s.started) {
      if (inRect(px, py, START_BTN)) api.startGame();
      return;
    }
    if (s.help) {
      if (inRect(px, py, HELP_CLOSE_BTN)) api.toggleHelp(false);
      return;
    }
    if (s.over) {
      if (inRect(px, py, NEW_BTN)) api.newGame();
      return;
    }
    // Panel kiri: baris benih (pilih + beli dengan klik kanan? klik = pilih, klik ganda = beli).
    for (let i = 0; i < CROPS.length; i++) {
      if (inRect(px, py, seedRowRect(i))) { api.selectCrop(CROPS[i].id); return; }
    }
    // Tombol alat.
    for (let i = 0; i < TOOLS.length; i++) {
      if (inRect(px, py, toolButtonRect(i))) { api.selectTool(TOOLS[i].id); return; }
    }
    // Tombol bawah.
    if (inRect(px, py, END_DAY_BTN)) { api.endDay(); return; }
    if (inRect(px, py, HELP_BTN)) { api.toggleHelp(true); return; }
    if (inRect(px, py, SOUND_BTN)) { api.toggleSound(); return; }
    if (inRect(px, py, NEW_BTN)) { api.newGame(); return; }
    // Petak kebun.
    const hit = plotAt(px, py);
    if (hit) { api.applyTool(hit.index); return; }
  }

  window.addEventListener('keydown', (e) => {
    const s = api.state();
    if (!s.started) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); api.startGame(); }
      return;
    }
    if (s.help) {
      if (e.key === 'Escape' || e.key.toLowerCase() === 'h') api.toggleHelp(false);
      return;
    }
    const k = e.key.toLowerCase();
    if (k === 'arrowup' || k === 'arrowdown' || k === 'arrowleft' || k === 'arrowright') {
      e.preventDefault();
      api.moveCursor(k.replace('arrow', ''));
      return;
    }
    if (k === 'enter' || k === ' ') { e.preventDefault(); api.applyToolAtCursor(); return; }
    if (k === 'n') { api.endDay(); return; }
    if (k === 'h') { api.toggleHelp(true); return; }
    if (k === 'm') { api.toggleSound(); return; }
    if (k === 'w') { api.selectTool('water'); return; }
    if (k === 'c') { api.selectTool('shovel'); return; }
    if (k === 'v') { api.selectTool('harvest'); return; }
    const num = parseInt(k, 10);
    if (num >= 1 && num <= CROPS.length) {
      api.selectCrop(CROPS[num - 1].id);
      api.selectTool('seed');
    }
  });
}
