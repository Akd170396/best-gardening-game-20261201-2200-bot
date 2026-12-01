// render.js — semua yang terlihat di layar: kebun, tanaman di tiap tahap,
// panel benih, inventaris panen, kalender musim, dan layar judul.
// Menggambar dengan bentuk kanvas saja (tanpa gambar luar), supaya game
// tetap jalan tanpa jaringan.

import { CROPS, SEASONS, cropById, seasonOf, dayInSeason, seasonTarget, WATER_DRY_LINE } from './config.js';
import { growthStage, isReady } from './plants.js';
import { W, H, TOP_BAR, LEFT_PANEL, RIGHT_PANEL, BOTTOM_BAR, GARDEN, plotRect, seedRowRect, toolButtonRect, TOOLS, END_DAY_BTN, HELP_BTN, SOUND_BTN, NEW_BTN, START_BTN, HELP_CLOSE_BTN } from './layout.js';

export function draw(ctx, state, hover) {
  ctx.clearRect(0, 0, W, H);
  const season = seasonOf(state.day);
  // Langit / latar sesuai musim.
  ctx.fillStyle = season.light;
  ctx.fillRect(0, 0, W, H);
  drawTopBar(ctx, state, season);
  drawLeftPanel(ctx, state);
  drawGarden(ctx, state, hover);
  drawRightPanel(ctx, state, season);
  drawBottomBar(ctx, state);
  drawCursorTool(ctx, state, hover);
  if (!state.started) drawTitle(ctx, state);
  if (state.help) drawHelp(ctx);
  if (state.over) drawYearEnd(ctx, state);
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function drawTopBar(ctx, state, season) {
  ctx.fillStyle = '#2e4a2b';
  ctx.fillRect(TOP_BAR.x, TOP_BAR.y, TOP_BAR.w, TOP_BAR.h);
  text(ctx, '🌻 Kebun Ceria', 16, 32, 26, '#fff8e1', 'left', true);
  // Kalender musim: 40 kotak hari, 4 blok musim. Label hari ini di dalam bar.
  const calX = 250, calW = 560, calY = 8, calH = 30;
  const dayW = calW / 40;
  for (let d = 1; d <= 40; d++) {
    const s = seasonOf(d);
    ctx.fillStyle = s.color;
    ctx.globalAlpha = d === state.day ? 1 : 0.45;
    ctx.fillRect(calX + (d - 1) * dayW, calY, dayW - 1, calH);
    ctx.globalAlpha = 1;
  }
  // Bingkai putih pada hari ini.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.strokeRect(calX + (state.day - 1) * dayW - 1, calY - 1, dayW + 1, calH + 2);
  text(ctx, `Hari ${state.day} • Musim ${season.name} (hari ke-${dayInSeason(state.day)} dari 10)`, calX + calW / 2, 54, 12, '#dcedc8', 'center');
  // Koin & level.
  text(ctx, `🪙 ${state.coins} koin`, 850, 24, 20, '#ffd54f', 'left', true);
  text(ctx, `⭐ Level ${state.level}`, 850, 46, 15, '#ffffff');
  text(ctx, `Skor ${state.earnedTotal}`, 1030, 24, 18, '#ffffff', 'left', true);
  text(ctx, `Panen ${state.harvests}×`, 1030, 46, 15, '#c8e6c9');
}

function drawLeftPanel(ctx, state) {
  ctx.fillStyle = '#f5efe0';
  ctx.fillRect(LEFT_PANEL.x, LEFT_PANEL.y, LEFT_PANEL.w, LEFT_PANEL.h);
  ctx.fillStyle = '#8d6e63';
  ctx.fillRect(LEFT_PANEL.x, LEFT_PANEL.y, LEFT_PANEL.w, 4);
  text(ctx, '🌱 Toko Benih', 16, 92, 18, '#4e342e', 'left', true);
  text(ctx, 'Klik untuk memilih • B = beli', 16, 114, 11, '#8d6e63');
  const season = seasonOf(state.day);
  CROPS.forEach((crop, i) => {
    const r = seedRowRect(i);
    const owned = state.seeds[crop.id] || 0;
    const selected = state.selectedCrop === crop.id && state.tool === 'seed';
    ctx.fillStyle = selected ? '#c8e6c9' : '#ffffff';
    rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.strokeStyle = selected ? '#43a047' : '#d7ccc8';
    ctx.lineWidth = selected ? 3 : 1;
    rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.stroke();
    drawCropIcon(ctx, crop, r.x + 26, r.y + 28, 20);
    text(ctx, crop.name, r.x + 52, r.y + 16, 15, '#3e2723', 'left', true);
    const fav = crop.fav.includes(season.id);
    text(ctx, fav ? '★ musim ini +50%' : '—', r.x + 52, r.y + 38, 11, fav ? '#2e7d32' : '#9e9e9e');
    text(ctx, `×${owned}`, r.x + r.w - 14, r.y + 16, 15, '#3e2723', 'right', true);
    text(ctx, `${crop.cost} koin`, r.x + r.w - 14, r.y + 38, 11, '#8d6e63', 'right');
  });
  text(ctx, '🧰 Alat  (W / H / C)', 16, 528, 16, '#4e342e', 'left', true);
  TOOLS.forEach((tool, i) => {
    const r = toolButtonRect(i);
    const active = state.tool === tool.id;
    ctx.fillStyle = active ? '#43a047' : '#e0e0e0';
    rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    text(ctx, `${tool.name}`, r.x + r.w / 2, r.y + r.h / 2, 14, active ? '#ffffff' : '#424242', 'center', active);
  });
  text(ctx, 'Klik petak memakai alat', 16, 640, 11, '#8d6e63');
  text(ctx, 'yang sedang aktif.', 16, 658, 11, '#8d6e63');
  text(ctx, 'Tombol: 1-6 benih, N hari,', 16, 690, 11, '#8d6e63');
  text(ctx, 'H bantuan, M suara.', 16, 708, 11, '#8d6e63');
}

function drawGarden(ctx, state, hover) {
  // Rumput latar.
  ctx.fillStyle = '#8bc34a';
  rr(ctx, GARDEN.x - 14, GARDEN.y - 14, GARDEN.cols * (GARDEN.cw + GARDEN.gap) + 4, GARDEN.rows * (GARDEN.ch + GARDEN.gap) + 4, 14);
  ctx.fill();
  ctx.fillStyle = '#7cb342';
  for (let i = 0; i < 40; i++) {
    const gx = GARDEN.x + ((i * 137) % 760);
    const gy = GARDEN.y + ((i * 89) % 540);
    ctx.beginPath(); ctx.arc(gx, gy, 3, 0, Math.PI * 2); ctx.fill();
  }
  for (let row = 0; row < GARDEN.rows; row++) {
    for (let col = 0; col < GARDEN.cols; col++) {
      const idx = row * GARDEN.cols + col;
      const plot = state.plots[idx];
      const r = plotRect(col, row);
      const isCursor = state.cursor.col === col && state.cursor.row === row;
      const isHover = hover && hover.col === col && hover.row === row;
      drawPlot(ctx, plot, r, isCursor || isHover);
    }
  }
}

function drawPlot(ctx, plot, r, highlight) {
  // Tanah.
  ctx.fillStyle = plot.water >= WATER_DRY_LINE ? '#6d4c41' : '#a1887f';
  rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(r.x + 10, r.y + 24 + i * 36, r.w - 20, 4);
  }
  if (highlight) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.stroke();
  }
  if (plot.weed) {
    drawWeed(ctx, r);
  } else if (plot.crop) {
    const crop = cropById(plot.crop);
    drawPlant(ctx, crop, growthStage(plot), r.x + r.w / 2, r.y + r.h - 18, plot.pest);
  }
  // Bar kelembapan tanah.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  rr(ctx, r.x + 8, r.y + r.h - 12, r.w - 16, 6, 3); ctx.fill();
  ctx.fillStyle = plot.water >= WATER_DRY_LINE ? '#4fc3f7' : '#ffb74d';
  rr(ctx, r.x + 8, r.y + r.h - 12, (r.w - 16) * (plot.water / 100), 6, 3); ctx.fill();
  if (plot.crop && isReady(plot)) {
    text(ctx, '✓ SIAP PANEN', r.x + r.w / 2, r.y + 16, 12, '#ffeb3b', 'center', true);
    ctx.strokeStyle = 'rgba(255,235,59,0.9)';
    ctx.lineWidth = 2;
    rr(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 10); ctx.stroke();
  }
}

function drawWeed(ctx, r) {
  ctx.strokeStyle = '#33691e';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    const x = r.x + 24 + i * 26;
    ctx.beginPath();
    ctx.moveTo(x, r.y + r.h - 20);
    ctx.quadraticCurveTo(x + 6, r.y + 70, x + 12, r.y + 44);
    ctx.stroke();
  }
  text(ctx, 'Gulma! Cangkul!', r.x + r.w / 2, r.y + 16, 11, '#d32f2f', 'center', true);
}

/** Tanaman pada tahap 0..4, digambar dari bentuk kanvas. */
function drawPlant(ctx, crop, stage, cx, baseY, pest) {
  if (stage === 0) {
    ctx.fillStyle = crop.seed;
    for (const [dx, dy] of [[-14, -6], [0, -10], [14, -6]]) {
      ctx.beginPath(); ctx.arc(cx + dx, baseY + dy, 4, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  if (stage === 1) {
    drawSprout(ctx, cx, baseY, 14, crop.leaf);
    return;
  }
  const h = stage === 2 ? 46 : stage === 3 ? 68 : 78;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx, baseY - h); ctx.stroke();
  drawLeaves(ctx, cx, baseY - h * 0.55, stage >= 3 ? 20 : 14, crop.leaf);
  if (crop.id === 'jagung' || crop.id === 'bunga') {
    drawLeaves(ctx, cx, baseY - h * 0.85, 16, crop.leaf);
  }
  if (stage >= 3) drawFruit(ctx, crop, cx, baseY - h, stage);
  if (stage === 4) drawSparkles(ctx, cx, baseY - h - 6);
  if (pest) {
    ctx.fillStyle = '#212121';
    for (const [dx, dy] of [[-10, -h - 4], [8, -h + 6], [0, -h - 14]]) {
      ctx.beginPath(); ctx.arc(cx + dx, baseY + dy, 3, 0, Math.PI * 2); ctx.fill();
    }
    text(ctx, 'Hama!', cx, baseY - h - 26, 11, '#d32f2f', 'center', true);
  }
}

function drawSprout(ctx, cx, baseY, s, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx, baseY - s); ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(cx - 7, baseY - s, 7, 4, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 7, baseY - s, 7, 4, 0.5, 0, Math.PI * 2); ctx.fill();
}

function drawLeaves(ctx, cx, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(cx - s * 0.7, y, s, s * 0.45, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + s * 0.7, y, s, s * 0.45, 0.5, 0, Math.PI * 2); ctx.fill();
}

function drawFruit(ctx, crop, cx, y, stage) {
  const big = stage === 4;
  ctx.fillStyle = crop.fruit;
  if (crop.id === 'tomat' || crop.id === 'stroberi') {
    for (const [dx, dy, r] of [[-16, 2, big ? 9 : 7], [10, -4, big ? 9 : 7], [0, 8, big ? 8 : 6]]) {
      ctx.beginPath(); ctx.arc(cx + dx, y + dy, r, 0, Math.PI * 2); ctx.fill();
    }
  } else if (crop.id === 'wortel') {
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath(); ctx.moveTo(cx + dx - 6, y + 2); ctx.lineTo(cx + dx + 6, y + 2); ctx.lineTo(cx + dx, y + 16); ctx.closePath(); ctx.fill();
    }
  } else if (crop.id === 'jagung') {
    ctx.beginPath(); ctx.ellipse(cx, y + 2, 9, big ? 16 : 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c8e6c9'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 9, y - 8); ctx.lineTo(cx + 9, y + 12); ctx.stroke();
  } else if (crop.id === 'labu') {
    ctx.beginPath(); ctx.ellipse(cx, y + 12, big ? 24 : 18, big ? 18 : 13, 0, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'bunga') {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * 14, y + Math.sin(a) * 14, 8, 5, a, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#6d4c41';
    ctx.beginPath(); ctx.arc(cx, y, big ? 11 : 8, 0, Math.PI * 2); ctx.fill();
  }
}

function drawSparkles(ctx, cx, y) {
  ctx.fillStyle = '#fff176';
  for (const [dx, dy] of [[-18, 0], [18, -6], [0, -12], [12, 6]]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, y + dy - 5); ctx.lineTo(cx + dx + 2, y + dy); ctx.lineTo(cx + dx, y + dy + 5); ctx.lineTo(cx + dx - 2, y + dy);
    ctx.closePath(); ctx.fill();
  }
}

/** Ikon kecil tanaman untuk baris toko benih. */
function drawCropIcon(ctx, crop, cx, cy, s) {
  ctx.fillStyle = crop.fruit;
  if (crop.id === 'labu') {
    ctx.beginPath(); ctx.ellipse(cx, cy + 4, s * 0.9, s * 0.65, 0, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'bunga') {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * s * 0.55, cy + Math.sin(a) * s * 0.55, s * 0.28, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#6d4c41'; ctx.beginPath(); ctx.arc(cx, cy, s * 0.35, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(cx, cy, s * 0.55, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = crop.leaf;
  ctx.beginPath(); ctx.ellipse(cx - 6, cy - s * 0.7, 6, 3, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 6, cy - s * 0.7, 6, 3, 0.5, 0, Math.PI * 2); ctx.fill();
}

function drawRightPanel(ctx, state, season) {
  ctx.fillStyle = '#f5efe0';
  ctx.fillRect(RIGHT_PANEL.x, RIGHT_PANEL.y, RIGHT_PANEL.w, RIGHT_PANEL.h);
  const weatherIcon = state.weather === 'rain' ? '🌧️' : state.weather === 'cloudy' ? '⛅' : '☀️';
  const weatherName = state.weather === 'rain' ? 'Hujan' : state.weather === 'cloudy' ? 'Berawan' : 'Cerah';
  text(ctx, `${weatherIcon} Cuaca: ${weatherName}`, RIGHT_PANEL.x + 16, 92, 16, '#4e342e', 'left', true);
  text(ctx, state.weather === 'rain' ? 'Hujan menyiram semua petak!' : 'Siram tanamanmu supaya tumbuh.', RIGHT_PANEL.x + 16, 114, 11, '#8d6e63');
  // Target musim.
  const target = seasonTarget(Math.floor(((state.day - 1) % 40) / 10));
  text(ctx, `🎯 Target Musim ${season.name}`, RIGHT_PANEL.x + 16, 150, 15, '#4e342e', 'left', true);
  text(ctx, `${state.earned} / ${target} koin musim ini`, RIGHT_PANEL.x + 16, 172, 12, '#6d4c41');
  ctx.fillStyle = '#e0e0e0'; rr(ctx, RIGHT_PANEL.x + 16, 182, 212, 12, 6); ctx.fill();
  ctx.fillStyle = '#43a047'; rr(ctx, RIGHT_PANEL.x + 16, 182, 212 * Math.min(1, state.earned / target), 12, 6); ctx.fill();
  // Inventaris panen.
  text(ctx, '🧺 Inventaris Panen', RIGHT_PANEL.x + 16, 226, 15, '#4e342e', 'left', true);
  let y = 252;
  let any = false;
  for (const crop of CROPS) {
    const n = state.harvest[crop.id] || 0;
    if (!n) continue;
    any = true;
    drawCropIcon(ctx, crop, RIGHT_PANEL.x + 30, y, 14);
    text(ctx, `${crop.name}`, RIGHT_PANEL.x + 52, y, 13, '#3e2723');
    text(ctx, `×${n}  (${crop.sell} koin)`, RIGHT_PANEL.x + 228, y, 13, '#6d4c41', 'right');
    y += 30;
  }
  if (!any) text(ctx, 'Belum ada panen. Tanam dulu!', RIGHT_PANEL.x + 16, y, 12, '#9e9e9e');
  // Statistik.
  y += 26;
  text(ctx, '📊 Kebunmu', RIGHT_PANEL.x + 16, y, 15, '#4e342e', 'left', true);
  y += 26;
  text(ctx, `Ditanam: ${state.planted}  •  Disiram: ${state.watered}`, RIGHT_PANEL.x + 16, y, 12, '#6d4c41');
  y += 22;
  const ready = state.plots.filter((p) => isReady(p)).length;
  const growing = state.plots.filter((p) => p.crop && !isReady(p)).length;
  text(ctx, `Tumbuh: ${growing}  •  Siap panen: ${ready}`, RIGHT_PANEL.x + 16, y, 12, '#6d4c41');
  y += 22;
  text(ctx, `Tahun ke-${Math.floor((state.day - 1) / 40) + 1} • Hari ${state.day}`, RIGHT_PANEL.x + 16, y, 12, '#6d4c41');
}

function drawBottomBar(ctx, state) {
  ctx.fillStyle = '#2e4a2b';
  ctx.fillRect(BOTTOM_BAR.x, BOTTOM_BAR.y, BOTTOM_BAR.w, BOTTOM_BAR.h);
  text(ctx, state.message, BOTTOM_BAR.x + 16, BOTTOM_BAR.y + 22, 14, '#fff8e1');
  const btn = (r, label, active) => {
    ctx.fillStyle = active ? '#ffd54f' : '#558b2f';
    rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    text(ctx, label, r.x + r.w / 2, r.y + r.h / 2 + 1, 16, active ? '#3e2723' : '#ffffff', 'center', true);
  };
  btn(END_DAY_BTN, '🌙 Akhiri Hari (N)', false);
  btn(HELP_BTN, '❓ Bantuan (H)', false);
  btn(SOUND_BTN, state.muted ? '🔇 Suara Mati' : '🔊 Suara Nyala', false);
  btn(NEW_BTN, '🌱 Kebun Baru', false);
}

function drawCursorTool(ctx, state, hover) {
  if (!state.started || state.help || state.over || !hover) return;
  const { x, y } = hover;
  if (state.tool === 'water') {
    drawWateringCan(ctx, x, y - 8);
  } else if (state.tool === 'harvest') {
    text(ctx, '🧺', x, y - 10, 26, '#000', 'center');
  } else if (state.tool === 'shovel') {
    text(ctx, '⛏️', x, y - 10, 26, '#000', 'center');
  } else if (state.tool === 'seed') {
    const crop = cropById(state.selectedCrop);
    if (crop) drawCropIcon(ctx, crop, x, y - 10, 16);
  }
}

function drawWateringCan(ctx, x, y) {
  // Gembor (penyiram) digambar dari bentuk: badan, cerat, gagang, tetesan air.
  ctx.fillStyle = '#78909c';
  rr(ctx, x - 14, y - 12, 28, 22, 5); ctx.fill();
  ctx.fillStyle = '#607d8b';
  ctx.beginPath(); ctx.moveTo(x + 12, y - 6); ctx.lineTo(x + 26, y + 2); ctx.lineTo(x + 12, y + 4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#546e7a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x - 2, y - 12, 9, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#4fc3f7';
  for (const [dx, dy] of [[26, 10], [30, 16], [24, 20]]) {
    ctx.beginPath(); ctx.arc(x + dx, y + dy, 2.5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(20, 40, 16, 0.82)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, '🌻', 640, 150, 90, '#fff', 'center');
  text(ctx, 'KEBUN CERIA', 640, 250, 64, '#fff8e1', 'center', true);
  text(ctx, 'Taman Empat Musim — tanam, siram, panen!', 640, 300, 22, '#c8e6c9', 'center');
  text(ctx, 'Enam tanaman, empat musim, cuaca yang berubah, gulma dan hama.', 640, 336, 16, '#a5d6a7', 'center');
  text(ctx, 'Tanam di musim yang tepat dan panen sebelum musim berganti.', 640, 362, 16, '#a5d6a7', 'center');
  text(ctx, 'Mouse + keyboard: 1-6 pilih benih • W siram • H panen • N akhiri hari', 640, 410, 15, '#ffffff', 'center');
  ctx.fillStyle = '#ffd54f';
  rr(ctx, START_BTN.x, START_BTN.y, START_BTN.w, START_BTN.h, 12); ctx.fill();
  text(ctx, '▶  MULAI BERKEBUN', START_BTN.x + START_BTN.w / 2, START_BTN.y + START_BTN.h / 2, 22, '#3e2723', 'center', true);
  text(ctx, 'Game asli buatan sendiri • tanpa unduhan • jalan luring', 640, 660, 13, '#81c784', 'center');
}

function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(20, 40, 16, 0.88)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#f5efe0';
  rr(ctx, 340, 90, 600, 580, 16); ctx.fill();
  text(ctx, '❓ Cara Bermain', 640, 130, 28, '#4e342e', 'center', true);
  const lines = [
    '1. Pilih benih di Toko Benih (klik, atau tombol 1-6).',
    '2. Klik petak kosong untuk menanam. Benih butuh koin.',
    '3. Siram dengan alat Siram (W) — tanah kering bikin',
    '    tanaman tumbuh 4x lebih lambat.',
    '4. Akhiri hari (N): tanaman tumbuh semalam. Hujan',
    '    menyiram semua petak gratis.',
    '5. Panen saat muncul “SIAP PANEN” (alat Panen / H).',
    '6. Bersihkan gulma & hama dengan Cangkul (C).',
    '',
    'Musim: tiap tanaman punya musim favorit — tumbuh',
    '1,5x lebih cepat. Di musim dingin hampir semua',
    'tanaman melambat, kecuali wortel dan labu.',
    'Capai target koin tiap musim. Tiap 5 panen naik level',
    'dan dapat bonus 20 koin. Tahun berakhir di hari ke-40.',
  ];
  lines.forEach((line, i) => text(ctx, line, 380, 172 + i * 26, 15, '#3e2723'));
  ctx.fillStyle = '#43a047';
  rr(ctx, HELP_CLOSE_BTN.x, HELP_CLOSE_BTN.y, HELP_CLOSE_BTN.w, HELP_CLOSE_BTN.h, 10); ctx.fill();
  text(ctx, 'Tutup (Esc)', HELP_CLOSE_BTN.x + HELP_CLOSE_BTN.w / 2, HELP_CLOSE_BTN.y + HELP_CLOSE_BTN.h / 2, 16, '#ffffff', 'center', true);
}

function drawYearEnd(ctx, state) {
  ctx.fillStyle = 'rgba(20, 40, 16, 0.82)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, '🎉 Satu Tahun Berlalu!', 640, 280, 44, '#fff8e1', 'center', true);
  text(ctx, `Kamu memanen ${state.harvests} tanaman dan meraih ${state.earnedTotal} koin.`, 640, 340, 20, '#c8e6c9', 'center');
  text(ctx, `Level akhir: ${state.level} • Tanaman ditanam: ${state.planted}`, 640, 376, 18, '#ffffff', 'center');
  text(ctx, 'Terima kasih sudah berkebun! Klik “Kebun Baru” untuk musim baru.', 640, 420, 16, '#a5d6a7', 'center');
}
