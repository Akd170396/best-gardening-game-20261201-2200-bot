// main.ts — program penyerahan Kebun Ceria (Node 22, standard library only).
// Menyalin game/ dan screenshots/ dari repo ini ke direktori output lalu
// menulis /output/dossier.json dengan pustaka make.fun yang dibundel.
// Di luar grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Catatan: JANGAN menghapus direktori output itu sendiri — hanya isinya —
// karena di grader /output adalah mount.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Pemeriksaan awal: gagal cepat dengan pesan jelas bila ada yang hilang,
// sebelum menyalin apa pun ke output.
const indexHtml = join(here, 'game', 'index.html');
if (!existsSync(indexHtml)) {
  console.error('main.ts: game/index.html tidak ditemukan — game belum lengkap.');
  process.exitCode = 1;
  process.exit(1);
}
const shotsDir = join(here, 'screenshots');
const shots = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((n) => !n.startsWith('.'))
  : [];
if (shots.length < 3 || shots.length > 4) {
  console.error(`main.ts: screenshots/ harus berisi 3 atau 4 gambar, ada ${shots.length}.`);
  process.exitCode = 1;
  process.exit(1);
}

// Kosongkan isi direktori output, tapi biarkan direktorinya tetap ada.
mkdirSync(out, { recursive: true });
for (const entry of ['game', 'screenshots', 'dossier.json']) {
  const target = join(out, entry);
  if (existsSync(target)) rmSync(target, { recursive: true, force: true });
}

cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Ringkasan isi output, supaya kegagalan terlihat di log sebelum submit.
function countTree(dir) {
  let files = 0;
  let bytes = 0;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const st = statSync(path);
    if (st.isDirectory()) {
      const sub = countTree(path);
      files += sub.files;
      bytes += sub.bytes;
    } else {
      files += 1;
      bytes += st.size;
    }
  }
  return { files, bytes };
}

// Batas yang sama dengan yang dipakai gate (lihat RULES.txt): game/ paling
// banyak 993 entri dan 48 MiB, tangkapan layar paling banyak 4 dan 256 KiB
// tiap-tiapnya, dan teks dossier paling banyak 160 KiB.
try {
  const dossier = buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(out, 'dossier.json'), dossier);
  const game = countTree(join(out, 'game'));
  console.log(`Kebun Ceria: game/ ${game.files} file (${game.bytes} byte), screenshots ${shots.length} (${shots.join(', ')}), dossier.json ${dossier.length} byte -> ${out}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('main.ts: no dossier.json written:', err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
