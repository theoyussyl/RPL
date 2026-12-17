import { MAX_INTERVAL, MAX_PHOTO_CHARS, UNITS } from '../constants';
import { isValidISO } from './dateUtils';

// Pemeriksa bentuk data. Dipakai saat memuat dari localStorage, file cadangan, dan cloud.
export const okInt = (n) => Number.isInteger(n) && n >= 1 && n <= MAX_INTERVAL;
export const optString = (v) => v === undefined || typeof v === 'string';
const optNum = (v, min, max) => v === null || v === undefined || (typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max);
export const validPhoto = (v) => v === undefined || v === '' || (typeof v === 'string' && v.startsWith('data:image/') && v.length <= MAX_PHOTO_CHARS);
export const arrayOf = (a, fn) => a === undefined || (Array.isArray(a) && a.every(fn));

export const isValidTask = (t) => Boolean(t && Number.isFinite(t.id) && typeof t.name === 'string' && t.name.trim()
  && okInt(t.every) && UNITS.includes(t.unit) && isValidISO(t.last));
export const isValidGrowth = (g) => Boolean(g && Number.isFinite(g.id) && isValidISO(g.date)
  && optNum(g.height, 0, 1000) && optNum(g.leaves, 0, 100000) && optString(g.note) && validPhoto(g.photo));
export const isValidHarvest = (h) => Boolean(h && Number.isFinite(h.id) && isValidISO(h.date)
  && typeof h.amount === 'number' && Number.isFinite(h.amount) && h.amount > 0
  && typeof h.unit === 'string' && optString(h.quality) && optString(h.note));
