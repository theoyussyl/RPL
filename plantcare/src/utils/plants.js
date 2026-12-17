import { MAX_HARVEST_DAYS, MAX_HISTORY, MAX_QUANTITY, UNITS } from '../constants';
import { isValidISO } from './dateUtils';
import { arrayOf, isValidGrowth, isValidHarvest, isValidTask, okInt, optString, validPhoto } from './schema';

const HISTORY_TYPES = ['water', 'fert', 'task'];
const validHistoryEntry = (e) => Boolean(e && HISTORY_TYPES.includes(e.type) && isValidISO(e.date)
  && optString(e.label) && optString(e.fertilizer) && optString(e.unit) && (e.amount === undefined || Number.isFinite(e.amount)));
const inRange = (v, min, max) => Number.isFinite(v) && v >= min && v <= max;

// Data dari luar (localStorage, file cadangan, cloud) tidak dipercaya begitu saja: bentuknya dicek dulu.
// Semua kolom selain yang wajib bersifat opsional agar data versi lama tetap valid.
export const isValidPlant = (p) => Boolean(p && typeof p === 'object' && Number.isFinite(p.id)
  && typeof p.name === 'string' && p.name.trim() && typeof p.emoji === 'string'
  && UNITS.includes(p.waterUnit) && UNITS.includes(p.fertUnit)
  && okInt(p.waterEvery) && okInt(p.fertEvery)
  && isValidISO(p.lastWater) && isValidISO(p.lastFert)
  && optString(p.location) && optString(p.notes) && validPhoto(p.photo)
  && arrayOf(p.history, validHistoryEntry)
  && optString(p.kind) && (p.quantity === undefined || (Number.isInteger(p.quantity) && inRange(p.quantity, 1, MAX_QUANTITY)))
  && (p.plantedOn === undefined || p.plantedOn === '' || isValidISO(p.plantedOn))
  && (p.harvestDays === undefined || p.harvestDays === null || (Number.isInteger(p.harvestDays) && inRange(p.harvestDays, 1, MAX_HARVEST_DAYS)))
  && (p.status === undefined || p.status === 'aktif' || p.status === 'selesai')
  && (p.harvestable === undefined || typeof p.harvestable === 'boolean')
  && optString(p.fertilizerType) && (p.fertilizerAmount === undefined || inRange(p.fertilizerAmount, 0, 100000)) && optString(p.fertilizerUnit)
  && arrayOf(p.tasks, isValidTask) && arrayOf(p.growth, isValidGrowth) && arrayOf(p.harvests, isValidHarvest));

// Apakah tanaman ini dipanen (sayur, buah, bunga potong)? Pilihan pengguna menang; data lama diturunkan dari
// umur panen atau catatan panen yang sudah ada. Tanaman hias biasanya tidak dipanen.
export const canHarvest = (p) => p.harvestable ?? (Number.isInteger(p.harvestDays) || (p.harvests ?? []).length > 0);

// Melengkapi kolom opsional dengan nilai bawaan
export const normalizePlant = (p) => ({
  kind: '', quantity: 1, plantedOn: '', harvestDays: null, status: 'aktif',
  location: '', notes: '', photo: '',
  fertilizerType: '', fertilizerAmount: 0, fertilizerUnit: 'gram',
  tasks: [], growth: [], harvests: [], history: [],
  ...p,
  harvestable: canHarvest(p),
});

export const isActive = (p) => (p.status ?? 'aktif') !== 'selesai';

// Operasi daftar tanaman sebagai fungsi murni (tidak mengubah daftar asli).
// Id baru selalu lebih besar dari id yang ada, sehingga tidak bisa bentrok.
export const addToList = (list, plant) => [...list, { ...normalizePlant(plant), id: Math.max(Date.now(), ...list.map((p) => p.id + 1)) }];
export const updateInList = (list, id, data) => list.map((p) => (p.id === id ? { ...p, ...data } : p));
export const removeFromList = (list, id) => list.filter((p) => p.id !== id);

// Riwayat perawatan: terbaru di depan, dibatasi MAX_HISTORY entri
export const addHistory = (history = [], entry) => [entry, ...history].slice(0, MAX_HISTORY);

// Entri riwayat untuk siram/pupuk. Pupuk mencatat jenis dan jumlah bawaan tanaman bila diisi.
const careEntry = (p, field, date) => {
  if (field === 'lastWater') return { type: 'water', date };
  const entry = { type: 'fert', date };
  if (p.fertilizerType) entry.fertilizer = p.fertilizerType;
  if (p.fertilizerAmount > 0) { entry.amount = p.fertilizerAmount; entry.unit = p.fertilizerUnit || 'gram'; }
  return entry;
};

// Menandai siram/pupuk selesai: memperbarui tanggal terakhir sekaligus mencatat riwayat
export const markCareDone = (list, id, field, date) => list.map((p) => (p.id === id
  ? { ...p, [field]: date, history: addHistory(p.history, careEntry(p, field, date)) }
  : p));
