import { MAX_HISTORY, MAX_INTERVAL, MAX_PHOTO_CHARS, UNITS } from '../constants';
import { isValidISO } from './dateUtils';

const okInt = (n) => Number.isInteger(n) && n >= 1 && n <= MAX_INTERVAL;
const optString = (v) => v === undefined || typeof v === 'string';
const validPhoto = (v) => v === undefined || v === '' || (typeof v === 'string' && v.startsWith('data:image/') && v.length <= MAX_PHOTO_CHARS);
const validHistory = (h) => h === undefined || (Array.isArray(h) && h.every((e) => e && ['water', 'fert'].includes(e.type) && isValidISO(e.date)));

// Data dari luar (localStorage, file cadangan, cloud) tidak dipercaya begitu saja: bentuknya dicek dulu.
// Kolom lokasi, catatan, foto, dan riwayat bersifat opsional agar data versi lama tetap valid.
export const isValidPlant = (p) => Boolean(p && typeof p === 'object' && Number.isFinite(p.id)
  && typeof p.name === 'string' && p.name.trim() && typeof p.emoji === 'string'
  && UNITS.includes(p.waterUnit) && UNITS.includes(p.fertUnit)
  && okInt(p.waterEvery) && okInt(p.fertEvery)
  && isValidISO(p.lastWater) && isValidISO(p.lastFert)
  && optString(p.location) && optString(p.notes) && validPhoto(p.photo) && validHistory(p.history));

// Melengkapi kolom opsional dengan nilai bawaan
export const normalizePlant = (p) => ({ location: '', notes: '', photo: '', history: [], ...p });

// Operasi daftar tanaman sebagai fungsi murni (tidak mengubah daftar asli).
// Id baru selalu lebih besar dari id yang ada, sehingga tidak bisa bentrok.
export const addToList = (list, plant) => [...list, { ...normalizePlant(plant), id: Math.max(Date.now(), ...list.map((p) => p.id + 1)) }];
export const updateInList = (list, id, data) => list.map((p) => (p.id === id ? { ...p, ...data } : p));
export const removeFromList = (list, id) => list.filter((p) => p.id !== id);

// Riwayat perawatan: terbaru di depan, dibatasi MAX_HISTORY entri
export const addHistory = (history = [], entry) => [entry, ...history].slice(0, MAX_HISTORY);

// Menandai siram/pupuk selesai: memperbarui tanggal terakhir sekaligus mencatat riwayat
export const markCareDone = (list, id, field, date) => list.map((p) => (p.id === id
  ? { ...p, [field]: date, history: addHistory(p.history, { type: field === 'lastWater' ? 'water' : 'fert', date }) }
  : p));
