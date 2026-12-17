// Lapisan penyimpanan (service). Saat ini memakai localStorage.
// Untuk pindah ke Supabase/Firebase, cukup ganti isi fungsi di file ini;
// hooks dan komponen tidak perlu diubah.
import { DEFAULT_THEME, THEMES } from '../constants';
import { seedPlants } from '../data/seed';
import { isValidPlant, normalizePlant } from '../utils/plants';

export const PLANTS_KEY = 'plantcare-plants';
const THEME_KEY = 'plantcare-theme';

const read = (key, fallback) => {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
};
// Mengembalikan false bila gagal (mis. penyimpanan browser penuh)
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };

export const getPlants = () => {
  const saved = read(PLANTS_KEY, null);
  if (!Array.isArray(saved)) return seedPlants();
  const good = saved.filter(isValidPlant).map(normalizePlant); // data dicek, lalu dilengkapi kolom opsional
  return good.length || !saved.length ? good : seedPlants();
};
export const savePlants = (list) => write(PLANTS_KEY, list);

export const getTheme = () => { const t = read(THEME_KEY, DEFAULT_THEME); return t in THEMES ? t : DEFAULT_THEME; };
export const saveTheme = (t) => write(THEME_KEY, t);
export const getNotified = () => { const v = read('plantcare-notified', {}); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; };
export const saveNotified = (v) => write('plantcare-notified', v);
