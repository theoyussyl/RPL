import { describe, expect, it } from 'vitest';
import { addHistory, addToList, canHarvest, isValidPlant, markCareDone, normalizePlant, removeFromList, updateInList } from './plants';

const base = () => [{ id: 1, name: 'A' }, { id: 2, name: 'B' }];

describe('operasi daftar tanaman', () => {
  it('addToList menambah tanpa mengubah daftar asli', () => {
    const list = base();
    const next = addToList(list, { name: 'C' });
    expect(next).toHaveLength(3);
    expect(list).toHaveLength(2);
  });
  it('id baru selalu lebih besar dari id yang ada', () => {
    const next = addToList([{ id: 9999999999999, name: 'X' }], { name: 'Y' });
    expect(next[1].id).toBe(10000000000000);
  });
  it('updateInList hanya mengubah target', () => {
    const next = updateInList(base(), 1, { name: 'Baru' });
    expect(next.map((p) => p.name)).toEqual(['Baru', 'B']);
  });
  it('removeFromList menghapus target', () => expect(removeFromList(base(), 1).map((p) => p.id)).toEqual([2]));
});

describe('markCareDone & riwayat', () => {
  const plant = (o = {}) => ({ id: 1, name: 'A', lastWater: '2026-06-01', lastFert: '2026-06-01', history: [], ...o });
  it('memperbarui tanggal dan mencatat riwayat siram', () => {
    const [p] = markCareDone([plant()], 1, 'lastWater', '2026-06-15');
    expect(p.lastWater).toBe('2026-06-15');
    expect(p.history).toEqual([{ type: 'water', date: '2026-06-15' }]);
  });
  it('mencatat riwayat pupuk, entri terbaru di depan', () => {
    const [p] = markCareDone([plant({ history: [{ type: 'water', date: '2026-06-10' }] })], 1, 'lastFert', '2026-06-15');
    expect(p.history[0]).toEqual({ type: 'fert', date: '2026-06-15' });
    expect(p.history).toHaveLength(2);
  });
  it('riwayat dibatasi 100 entri', () => {
    const many = Array.from({ length: 100 }, () => ({ type: 'water', date: '2026-01-01' }));
    expect(addHistory(many, { type: 'fert', date: '2026-06-15' })).toHaveLength(100);
  });
  it('pemupukan mencatat jenis dan jumlah bawaan tanaman', () => {
    const [p] = markCareDone([plant({ fertilizerType: 'NPK', fertilizerAmount: 5, fertilizerUnit: 'gram' })], 1, 'lastFert', '2026-06-15');
    expect(p.history[0]).toEqual({ type: 'fert', date: '2026-06-15', fertilizer: 'NPK', amount: 5, unit: 'gram' });
  });
  it('tanaman lain tidak berubah', () => {
    const list = markCareDone([plant({ id: 1 }), plant({ id: 2 })], 1, 'lastWater', '2026-06-15');
    expect(list[1].history).toEqual([]);
  });
  it('data lama tanpa riwayat tetap bisa dicatat', () => {
    const old = { id: 1, name: 'A', lastWater: '2026-06-01', lastFert: '2026-06-01' };
    expect(markCareDone([old], 1, 'lastWater', '2026-06-15')[0].history).toHaveLength(1);
  });
});

describe('isValidPlant & normalizePlant', () => {
  const base = { id: 1, name: 'A', emoji: '🌿', waterEvery: 2, waterUnit: 'hari', fertEvery: 1, fertUnit: 'bulan', lastWater: '2026-01-01', lastFert: '2026-01-01' };
  it('data versi lama (tanpa kolom opsional) tetap valid', () => expect(isValidPlant(base)).toBe(true));
  it('normalizePlant melengkapi kolom opsional', () => expect(normalizePlant(base)).toMatchObject({ location: '', notes: '', photo: '', history: [] }));
  it('normalizePlant melengkapi data penanaman', () => expect(normalizePlant(base)).toMatchObject({ kind: '', quantity: 1, status: 'aktif', tasks: [], growth: [], harvests: [] }));
  it('jumlah tanaman harus bilangan bulat positif', () => {
    expect(isValidPlant({ ...base, quantity: 3 })).toBe(true);
    expect(isValidPlant({ ...base, quantity: 0 })).toBe(false);
    expect(isValidPlant({ ...base, quantity: 1.5 })).toBe(false);
  });
  it('status hanya aktif atau selesai', () => {
    expect(isValidPlant({ ...base, status: 'selesai' })).toBe(true);
    expect(isValidPlant({ ...base, status: 'mati' })).toBe(false);
  });
  it('tanggal tanam dan umur panen divalidasi', () => {
    expect(isValidPlant({ ...base, plantedOn: '2026-05-01', harvestDays: 90 })).toBe(true);
    expect(isValidPlant({ ...base, plantedOn: 'kemarin' })).toBe(false);
    expect(isValidPlant({ ...base, harvestDays: 0 })).toBe(false);
  });
  it('jadwal, pertumbuhan, dan panen yang rusak ditolak', () => {
    expect(isValidPlant({ ...base, tasks: [{ id: 1, name: 'Pangkas', every: 1, unit: 'bulan', last: '2026-01-01' }] })).toBe(true);
    expect(isValidPlant({ ...base, tasks: [{ id: 1, name: '', every: 1, unit: 'bulan', last: '2026-01-01' }] })).toBe(false);
    expect(isValidPlant({ ...base, growth: [{ id: 1, date: '2026-01-01', height: -5 }] })).toBe(false);
    expect(isValidPlant({ ...base, harvests: [{ id: 1, date: '2026-01-01', amount: 0, unit: 'kg' }] })).toBe(false);
  });
  it('lokasi bukan teks ditolak', () => expect(isValidPlant({ ...base, location: 5 })).toBe(false));
  it('foto harus berupa data URL gambar', () => {
    expect(isValidPlant({ ...base, photo: 'data:image/jpeg;base64,AAAA' })).toBe(true);
    expect(isValidPlant({ ...base, photo: 'http://situs-lain/gambar.jpg' })).toBe(false);
  });
  it('foto terlalu besar ditolak', () => expect(isValidPlant({ ...base, photo: `data:image/jpeg;base64,${'A'.repeat(150001)}` })).toBe(false));
  it('riwayat dengan entri rusak ditolak', () => expect(isValidPlant({ ...base, history: [{ type: 'lain', date: '2026-01-01' }] })).toBe(false));
});

describe('canHarvest', () => {
  const base = { id: 1, name: 'A', emoji: '🌿', waterEvery: 2, waterUnit: 'hari', fertEvery: 1, fertUnit: 'bulan', lastWater: '2026-01-01', lastFert: '2026-01-01' };
  it('pilihan pengguna menang', () => {
    expect(canHarvest({ ...base, harvestable: true })).toBe(true);
    expect(canHarvest({ ...base, harvestable: false, harvestDays: 60 })).toBe(false);
  });
  it('data lama diturunkan dari umur panen', () => expect(canHarvest({ ...base, harvestDays: 60 })).toBe(true));
  it('data lama diturunkan dari catatan panen', () => expect(canHarvest({ ...base, harvests: [{ id: 1 }] })).toBe(true));
  it('tanaman hias biasa tidak dipanen', () => expect(canHarvest(base)).toBe(false));
  it('normalizePlant mengisi harvestable', () => {
    expect(normalizePlant(base).harvestable).toBe(false);
    expect(normalizePlant({ ...base, harvestDays: 30 }).harvestable).toBe(true);
    expect(normalizePlant({ ...base, harvestable: false, harvestDays: 30 }).harvestable).toBe(false);
  });
  it('harvestable harus boolean', () => {
    expect(isValidPlant({ ...base, harvestable: true })).toBe(true);
    expect(isValidPlant({ ...base, harvestable: 'ya' })).toBe(false);
  });
});
