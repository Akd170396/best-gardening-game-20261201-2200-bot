// audio.js — bunyi-bunyian kecil dari WebAudio, tanpa file suara.
// Setiap aksi punya nada sendiri; semua dibuat dari osilator, jadi game
// tetap tanpa permintaan jaringan.

let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }

function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.08, when = 0) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + when;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  plant()   { tone(420, 0.12, 'triangle', 0.09); tone(640, 0.14, 'triangle', 0.07, 0.06); },
  water()   { tone(900, 0.08, 'sine', 0.05); tone(700, 0.1, 'sine', 0.05, 0.07); tone(500, 0.12, 'sine', 0.05, 0.14); },
  harvest() { [523, 659, 784].forEach((f, i) => tone(f, 0.16, 'triangle', 0.09, i * 0.07)); },
  error()   { tone(180, 0.15, 'square', 0.04); },
  coin()    { tone(988, 0.1, 'sine', 0.07); tone(1319, 0.18, 'sine', 0.07, 0.08); },
  day()     { [392, 523, 659].forEach((f, i) => tone(f, 0.2, 'sine', 0.06, i * 0.09)); },
  level()   { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.08, i * 0.08)); },
  click()   { tone(600, 0.05, 'square', 0.03); },
};
