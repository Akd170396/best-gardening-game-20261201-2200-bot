// plants.js — logika tanaman: menanam, menyiram, tumbuh semalam, panen,
// gulma, dan hama. Semua aturan main tinggal di sini, render hanya menggambar.

import {
  CROPS, cropById, seasonMultiplier, seasonOf,
  GROWTH_PER_DAY, WATER_MAX, WATER_DRY_LINE, WATER_DAILY_LOSS,
  WEED_CHANCE, PEST_CHANCE, LEVEL_HARVESTS, LEVEL_BONUS,
} from './config.js';

/** Tahap tumbuh 0..4 dari poin progres: benih, kecambah, tumbuh, dewasa, siap panen. */
export function growthStage(plot) {
  const crop = cropById(plot.crop);
  if (!crop) return -1;
  const need = crop.days * GROWTH_PER_DAY;
  const r = plot.progress / need;
  if (r >= 1) return 4;
  if (r >= 0.85) return 3;
  if (r >= 0.5) return 2;
  if (r >= 0.2) return 1;
  return 0;
}

export function isReady(plot) {
  return plot.crop !== null && growthStage(plot) === 4;
}

export function plantSeed(state, index) {
  const plot = state.plots[index];
  const crop = cropById(state.selectedCrop);
  if (!crop) return 'Pilih benih dulu.';
  if (plot.weed) return 'Bersihkan gulma dengan cangkul dulu!';
  if (plot.crop) return 'Petak ini sudah ditanami.';
  if ((state.seeds[crop.id] || 0) <= 0) return `Benih ${crop.name} habis — beli di toko benih.`;
  state.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.progress = 0;
  plot.water = Math.max(plot.water, 50);
  plot.pest = false;
  state.planted += 1;
  return `${crop.name} ditanam! Siram supaya cepat tumbuh.`;
}

export function waterPlot(state, index) {
  const plot = state.plots[index];
  if (plot.weed) return 'Gulma tidak perlu disiram — cangkul saja.';
  plot.water = WATER_MAX;
  state.watered += 1;
  return plot.crop ? `${cropById(plot.crop).name} disiram sampai lembap.` : 'Tanah dibasahi, siap ditanami.';
}

export function harvestPlot(state, index) {
  const plot = state.plots[index];
  if (!plot.crop) return 'Tidak ada tanaman di petak ini.';
  if (!isReady(plot)) return `${cropById(plot.crop).name} belum siap panen — tunggu sampai berbuah.`;
  const crop = cropById(plot.crop);
  const bonus = state.level >= 3 ? 2 : 0; // tukang kebun senior memanen lebih banyak
  const gain = crop.sell + bonus;
  state.coins += gain;
  state.earned += gain;
  state.earnedTotal += gain;
  state.harvests += 1;
  state.harvest[crop.id] = (state.harvest[crop.id] || 0) + 1;
  plot.crop = null;
  plot.progress = 0;
  plot.pest = false;
  const leveled = checkLevel(state);
  return `Panen ${crop.name}! +${gain} koin.${leveled ? ` Naik ke level ${state.level}! Bonus +${LEVEL_BONUS} koin.` : ''}`;
}

export function shovelPlot(state, index) {
  const plot = state.plots[index];
  if (plot.weed) {
    plot.weed = false;
    return 'Gulma dicabut. Petak bersih lagi!';
  }
  if (plot.pest) {
    plot.pest = false;
    return 'Hama dibersihkan. Tanaman bisa tumbuh lagi.';
  }
  if (plot.crop && !isReady(plot)) {
    const name = cropById(plot.crop).name;
    plot.crop = null;
    plot.progress = 0;
    return `${name} dicabut.`;
  }
  return 'Tidak ada yang perlu dicangkul di sini.';
}

export function checkLevel(state) {
  const want = Math.floor(state.harvests / LEVEL_HARVESTS) + 1;
  if (want > state.level) {
    state.level = want;
    state.coins += LEVEL_BONUS;
    state.earned += LEVEL_BONUS;
    return true;
  }
  return false;
}

/** Satu malam berlalu: tanaman tumbuh menurut air + musim, cuaca, gulma, hama. */
export function advanceDay(state, rng) {
  const season = seasonOf(state.day + 1);
  const weather = rollWeather(rng);
  state.weather = weather.id;
  state.day += 1;

  for (const plot of state.plots) {
    if (weather.rain) plot.water = WATER_MAX;
    if (plot.crop) {
      const crop = cropById(plot.crop);
      const moist = plot.water >= WATER_DRY_LINE;
      const mult = seasonMultiplier(crop, season.id) * (moist ? 1 : 0.25) * (plot.pest ? 0.5 : 1);
      const need = crop.days * GROWTH_PER_DAY;
      plot.progress = Math.min(need, plot.progress + GROWTH_PER_DAY * mult);
      if (rng() < PEST_CHANCE && growthStage(plot) >= 1 && growthStage(plot) < 4) plot.pest = true;
    } else if (!plot.weed && rng() < WEED_CHANCE) {
      plot.weed = true;
    }
    plot.water = Math.max(0, plot.water - WATER_DAILY_LOSS);
  }
  return weather;
}

export function rollWeather(rng) {
  let roll = rng();
  for (const w of [{ id: 'sunny', chance: 0.55 }, { id: 'cloudy', chance: 0.25 }, { id: 'rain', chance: 0.2 }]) {
    if (roll < w.chance) return w;
    roll -= w.chance;
  }
  return { id: 'sunny', chance: 0.55 };
}

/** Tanaman yang tersedia di toko hari ini: semua, harga naik sedikit di luar musim favorit. */
export function shopPrice(crop, seasonId) {
  return crop.fav.includes(seasonId) ? crop.cost : crop.cost + 1;
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  const season = seasonOf(state.day);
  const price = shopPrice(crop, season.id);
  if (state.coins < price) return `Koin tidak cukup untuk benih ${crop.name} (${price} koin).`;
  state.coins -= price;
  state.seeds[crop.id] = (state.seeds[crop.id] || 0) + 1;
  return `Beli 1 benih ${crop.name} (${price} koin).`;
}

export { CROPS };
