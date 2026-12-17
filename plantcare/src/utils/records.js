import { MAX_GROWTH, MAX_HARVESTS, MAX_INTERVAL, MAX_NAME, MAX_NOTES, MAX_TASKS, FERT_UNITS, HARVEST_UNITS, QUALITIES, UNITS } from '../constants';
import { isValidISO, today } from './dateUtils';
import { addHistory } from './plants';

const nextId = (arr = []) => Math.max(0, ...arr.map((x) => x.id)) + 1;
const mapPlant = (list, id, fn) => list.map((p) => (p.id === id ? fn(p) : p));
const blank = (v) => v === undefined || v === null || v === '';
const dateError = (d) => {
  if (!isValidISO(d)) return 'Tanggal wajib diisi.';
  return d > today() ? 'Tidak boleh di masa depan.' : undefined;
};

/* ---------- Jadwal perawatan lain (pemangkasan, penyemprotan, dll.) ---------- */
export const addTask = (list, id, task) => mapPlant(list, id, (p) => ((p.tasks ?? []).length >= MAX_TASKS
  ? p : { ...p, tasks: [...(p.tasks ?? []), { ...task, id: nextId(p.tasks) }] }));
export const removeTask = (list, id, taskId) => mapPlant(list, id, (p) => ({ ...p, tasks: (p.tasks ?? []).filter((t) => t.id !== taskId) }));
export const markTaskDone = (list, id, taskId, date) => mapPlant(list, id, (p) => {
  const task = (p.tasks ?? []).find((t) => t.id === taskId);
  if (!task) return p;
  return { ...p, tasks: p.tasks.map((t) => (t.id === taskId ? { ...t, last: date } : t)), history: addHistory(p.history, { type: 'task', date, label: task.name }) };
});
export function validateTask(f) {
  const e = {};
  const name = (f.name ?? '').trim();
  if (!name) e.name = 'Nama perawatan wajib diisi.';
  else if (name.length > MAX_NAME) e.name = `Maksimal ${MAX_NAME} karakter.`;
  const n = Number(f.every);
  if (!Number.isInteger(n) || n < 1 || n > MAX_INTERVAL) e.every = `Isi bilangan bulat 1–${MAX_INTERVAL}.`;
  if (!UNITS.includes(f.unit)) e.unit = 'Satuan tidak valid.';
  const d = dateError(f.last);
  if (d) e.last = d;
  return e;
}

/* ---------- Monitoring pertumbuhan ---------- */
export const addGrowth = (list, id, entry) => mapPlant(list, id, (p) => ({ ...p, growth: [...(p.growth ?? []), { ...entry, id: nextId(p.growth) }].slice(-MAX_GROWTH) }));
export const removeGrowth = (list, id, entryId) => mapPlant(list, id, (p) => ({ ...p, growth: (p.growth ?? []).filter((g) => g.id !== entryId) }));
export const growthSeries = (plant, metric) => (plant.growth ?? [])
  .filter((g) => g[metric] !== null && g[metric] !== undefined)
  .map((g) => ({ date: g.date, value: g[metric] }))
  .sort((a, b) => a.date.localeCompare(b.date));
export function validateGrowth(f) {
  const e = {};
  const d = dateError(f.date);
  if (d) e.date = d;
  if (!blank(f.height)) { const h = Number(f.height); if (!Number.isFinite(h) || h <= 0 || h > 1000) e.height = 'Isi angka 0–1000 cm.'; }
  if (!blank(f.leaves)) { const l = Number(f.leaves); if (!Number.isInteger(l) || l < 0 || l > 100000) e.leaves = 'Isi bilangan bulat ≥ 0.'; }
  if ((f.note ?? '').length > MAX_NOTES) e.note = `Maksimal ${MAX_NOTES} karakter.`;
  if (blank(f.height) && blank(f.leaves) && !(f.note ?? '').trim() && !f.photo) e.form = 'Isi minimal satu: tinggi, jumlah daun, catatan, atau foto.';
  return e;
}
export const toGrowthEntry = (f) => ({
  date: f.date,
  height: blank(f.height) ? null : Number(f.height),
  leaves: blank(f.leaves) ? null : Number(f.leaves),
  note: (f.note ?? '').trim(),
  photo: f.photo || '',
});

/* ---------- Pupuk ---------- */
// Mencatat pemupukan (jenis + jumlah) dan memajukan tanggal pupuk terakhir
export const logFertilizer = (list, id, { date, fertilizer, amount, unit }) => mapPlant(list, id, (p) => {
  const entry = { type: 'fert', date };
  if (fertilizer) entry.fertilizer = fertilizer;
  if (amount > 0) { entry.amount = amount; entry.unit = unit; }
  return { ...p, lastFert: !p.lastFert || date > p.lastFert ? date : p.lastFert, history: addHistory(p.history, entry) };
});
export function validateFertLog(f) {
  const e = {};
  const d = dateError(f.date);
  if (d) e.date = d;
  if (!(f.fertilizer ?? '').trim()) e.fertilizer = 'Jenis pupuk wajib diisi.';
  else if (f.fertilizer.trim().length > MAX_NAME) e.fertilizer = `Maksimal ${MAX_NAME} karakter.`;
  if (!blank(f.amount)) { const a = Number(f.amount); if (!Number.isFinite(a) || a < 0 || a > 100000) e.amount = 'Isi angka 0–100000.'; }
  if (!FERT_UNITS.includes(f.unit)) e.unit = 'Satuan tidak valid.';
  return e;
}

/* ---------- Panen ---------- */
export const addHarvest = (list, id, entry, finish = false) => mapPlant(list, id, (p) => ({
  ...p,
  harvests: [...(p.harvests ?? []), { ...entry, id: nextId(p.harvests) }].slice(-MAX_HARVESTS),
  status: finish ? 'selesai' : (p.status ?? 'aktif'),
}));
export const removeHarvest = (list, id, entryId) => mapPlant(list, id, (p) => ({ ...p, harvests: (p.harvests ?? []).filter((h) => h.id !== entryId) }));
export function validateHarvest(f) {
  const e = {};
  const d = dateError(f.date);
  if (d) e.date = d;
  const a = Number(f.amount);
  if (blank(f.amount) || !Number.isFinite(a) || a <= 0 || a > 10000000) e.amount = 'Isi jumlah lebih dari 0.';
  if (!HARVEST_UNITS.includes(f.unit)) e.unit = 'Satuan tidak valid.';
  if (!blank(f.quality) && !QUALITIES.includes(f.quality)) e.quality = 'Kualitas tidak valid.';
  if ((f.note ?? '').length > MAX_NOTES) e.note = `Maksimal ${MAX_NOTES} karakter.`;
  return e;
}
export const toHarvestEntry = (f) => ({ date: f.date, amount: Number(f.amount), unit: f.unit, quality: f.quality || '', note: (f.note ?? '').trim() });
