// Lapisan penyimpanan (service). Saat ini memakai localStorage.
// Untuk pindah ke Supabase/Firebase, cukup ganti isi fungsi di file ini;
// hooks dan komponen tidak perlu diubah.
import { DEFAULT_THEME, MAX_INTERVAL, THEMES, UNITS } from '../constants';
import { seedPlants } from '../data/seed';
import { isValidISO } from '../utils/dateUtils';

export const PLANTS_KEY = 'plantcare-plants';
const THEME_KEY = 'plantcare-theme';

const read = (key, fallback) => {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
};
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* abaikan */ } };

const okInt = (n) => Number.isInteger(n) && n >= 1 && n <= MAX_INTERVAL;
// Data dari localStorage tidak dipercaya begitu saja: bentuknya dicek dulu
const isValidPlant = (p) => Boolean(p && typeof p === 'object' && Number.isFinite(p.id)
  && typeof p.name === 'string' && p.name.trim() && typeof p.emoji === 'string'
  && UNITS.includes(p.waterUnit) && UNITS.includes(p.fertUnit)
  && okInt(p.waterEvery) && okInt(p.fertEvery)
  && isValidISO(p.lastWater) && isValidISO(p.lastFert));

export const getPlants = () => {
  const saved = read(PLANTS_KEY, null);
  if (!Array.isArray(saved)) return seedPlants();
  const good = saved.filter(isValidPlant);
  return good.length || !saved.length ? good : seedPlants();
};
export const savePlants = (list) => write(PLANTS_KEY, list);

export const getTheme = () => { const t = read(THEME_KEY, DEFAULT_THEME); return t in THEMES ? t : DEFAULT_THEME; };
export const saveTheme = (t) => write(THEME_KEY, t);
export const getNotified = () => { const v = read('plantcare-notified', {}); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; };
export const saveNotified = (v) => write('plantcare-notified', v);
