import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  addGrowth, addHarvest, addTask, growthSeries, logFertilizer, markTaskDone, removeGrowth, removeHarvest, removeTask,
  toGrowthEntry, toHarvestEntry, validateFertLog, validateGrowth, validateHarvest, validateTask,
} from './records';

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 5, 15, 10, 0, 0)); });
afterEach(() => vi.useRealTimers());

const plant = (o = {}) => ({ id: 1, name: 'A', lastFert: '2026-06-01', history: [], tasks: [], growth: [], harvests: [], ...o });
const task = { name: 'Pemangkasan', every: 1, unit: 'bulan', last: '2026-06-01' };

describe('jadwal perawatan lain', () => {
  it('addTask memberi id berurutan', () => {
    const l = addTask(addTask([plant()], 1, task), 1, task);
    expect(l[0].tasks.map((t) => t.id)).toEqual([1, 2]);
  });
  it('addTask dibatasi 10 jadwal', () => {
    let l = [plant()];
    for (let i = 0; i < 12; i += 1) l = addTask(l, 1, task);
    expect(l[0].tasks).toHaveLength(10);
  });
  it('removeTask menghapus jadwal', () => expect(removeTask(addTask([plant()], 1, task), 1, 1)[0].tasks).toEqual([]));
  it('markTaskDone memperbarui tanggal dan mencatat riwayat', () => {
    const [p] = markTaskDone(addTask([plant()], 1, task), 1, 1, '2026-06-15');
    expect(p.tasks[0].last).toBe('2026-06-15');
    expect(p.history[0]).toEqual({ type: 'task', date: '2026-06-15', label: 'Pemangkasan' });
  });
  it('markTaskDone dengan id yang tidak ada tidak mengubah apa pun', () => {
    const l = [plant()];
    expect(markTaskDone(l, 1, 99, '2026-06-15')[0]).toEqual(l[0]);
  });
  it('validateTask menerima data benar', () => expect(validateTask({ ...task })).toEqual({}));
  it('validateTask menolak nama kosong, interval salah, dan tanggal masa depan', () => {
    const e = validateTask({ name: ' ', every: 0, unit: 'bulan', last: '2026-06-16' });
    expect(e).toHaveProperty('name');
    expect(e).toHaveProperty('every');
    expect(e).toHaveProperty('last');
  });
});

describe('pertumbuhan', () => {
  const entry = { date: '2026-06-10', height: 20, leaves: 5, note: '', photo: '' };
  it('addGrowth memberi id berurutan', () => expect(addGrowth(addGrowth([plant()], 1, entry), 1, entry)[0].growth.map((g) => g.id)).toEqual([1, 2]));
  it('addGrowth dibatasi 60 catatan (yang terlama dibuang)', () => {
    let l = [plant()];
    for (let i = 0; i < 61; i += 1) l = addGrowth(l, 1, entry);
    expect(l[0].growth).toHaveLength(60);
    expect(l[0].growth[0].id).toBe(2);
  });
  it('removeGrowth menghapus catatan', () => expect(removeGrowth(addGrowth([plant()], 1, entry), 1, 1)[0].growth).toEqual([]));
  it('growthSeries terurut naik dan melewati nilai kosong', () => {
    const p = plant({ growth: [{ id: 1, date: '2026-06-12', height: 30, leaves: null }, { id: 2, date: '2026-06-05', height: 20, leaves: 6 }] });
    expect(growthSeries(p, 'height')).toEqual([{ date: '2026-06-05', value: 20 }, { date: '2026-06-12', value: 30 }]);
    expect(growthSeries(p, 'leaves')).toEqual([{ date: '2026-06-05', value: 6 }]);
  });
  it('validateGrowth meminta minimal satu isian', () => expect(validateGrowth({ date: '2026-06-15', height: '', leaves: '', note: '', photo: '' })).toHaveProperty('form'));
  it('validateGrowth menerima tinggi saja', () => expect(validateGrowth({ date: '2026-06-15', height: '12.5', leaves: '', note: '', photo: '' })).toEqual({}));
  it.each([['height', '-5'], ['height', 'abc'], ['height', '2000'], ['leaves', '1.5'], ['leaves', '-1']])('%s = %p ditolak', (k, v) => {
    expect(validateGrowth({ date: '2026-06-15', height: '10', leaves: '', note: '', photo: '', [k]: v })).toHaveProperty(k);
  });
  it('validateGrowth menolak tanggal masa depan dan catatan terlalu panjang', () => {
    const e = validateGrowth({ date: '2026-06-16', height: '10', leaves: '', note: 'a'.repeat(201), photo: '' });
    expect(e).toHaveProperty('date');
    expect(e).toHaveProperty('note');
  });
  it('toGrowthEntry mengubah teks menjadi angka', () => {
    expect(toGrowthEntry({ date: '2026-06-15', height: '25.5', leaves: '', note: '  sehat ', photo: '' })).toEqual({ date: '2026-06-15', height: 25.5, leaves: null, note: 'sehat', photo: '' });
  });
});

describe('pupuk', () => {
  it('logFertilizer mencatat jenis dan jumlah serta memajukan tanggal pupuk', () => {
    const [p] = logFertilizer([plant()], 1, { date: '2026-06-15', fertilizer: 'NPK', amount: 5, unit: 'gram' });
    expect(p.lastFert).toBe('2026-06-15');
    expect(p.history[0]).toEqual({ type: 'fert', date: '2026-06-15', fertilizer: 'NPK', amount: 5, unit: 'gram' });
  });
  it('logFertilizer tidak memundurkan tanggal pupuk terakhir', () => {
    const [p] = logFertilizer([plant({ lastFert: '2026-06-10' })], 1, { date: '2026-06-01', fertilizer: 'Kompos', amount: 0, unit: 'gram' });
    expect(p.lastFert).toBe('2026-06-10');
    expect(p.history[0]).toEqual({ type: 'fert', date: '2026-06-01', fertilizer: 'Kompos' });
  });
  it('validateFertLog menerima data benar', () => expect(validateFertLog({ date: '2026-06-15', fertilizer: 'NPK', amount: '5', unit: 'gram' })).toEqual({}));
  it('validateFertLog menolak jenis kosong, jumlah negatif, dan satuan salah', () => {
    const e = validateFertLog({ date: '2026-06-15', fertilizer: '', amount: '-1', unit: 'ton' });
    expect(e).toHaveProperty('fertilizer');
    expect(e).toHaveProperty('amount');
    expect(e).toHaveProperty('unit');
  });
});

describe('panen', () => {
  const entry = { date: '2026-06-14', amount: 2, unit: 'kg', quality: 'Baik', note: '' };
  it('addHarvest biasa menjaga status aktif', () => {
    const [p] = addHarvest([plant()], 1, entry);
    expect(p.harvests).toEqual([{ ...entry, id: 1 }]);
    expect(p.status).toBe('aktif');
  });
  it('addHarvest dengan panen terakhir menandai tanaman selesai', () => expect(addHarvest([plant()], 1, entry, true)[0].status).toBe('selesai'));
  it('removeHarvest menghapus catatan panen', () => expect(removeHarvest(addHarvest([plant()], 1, entry), 1, 1)[0].harvests).toEqual([]));
  it('validateHarvest menerima data benar', () => expect(validateHarvest({ ...entry, amount: '2' })).toEqual({}));
  it.each(['', '0', '-3', 'abc'])('jumlah panen %p ditolak', (v) => expect(validateHarvest({ ...entry, amount: v })).toHaveProperty('amount'));
  it('validateHarvest menolak satuan dan kualitas yang tidak dikenal', () => {
    const e = validateHarvest({ ...entry, amount: '1', unit: 'ton', quality: 'Super' });
    expect(e).toHaveProperty('unit');
    expect(e).toHaveProperty('quality');
  });
  it('toHarvestEntry mengubah jumlah menjadi angka', () => expect(toHarvestEntry({ ...entry, amount: '2.5', note: ' ok ' })).toMatchObject({ amount: 2.5, note: 'ok' }));
});
