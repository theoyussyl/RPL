import { describe, expect, it } from 'vitest';
import { addHistory, addToList, isValidPlant, markCareDone, normalizePlant, removeFromList, updateInList } from './plants';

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
  it('riwayat dibatasi 30 entri', () => {
    const many = Array.from({ length: 30 }, () => ({ type: 'water', date: '2026-01-01' }));
    expect(addHistory(many, { type: 'fert', date: '2026-06-15' })).toHaveLength(30);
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
  it('lokasi bukan teks ditolak', () => expect(isValidPlant({ ...base, location: 5 })).toBe(false));
  it('foto harus berupa data URL gambar', () => {
    expect(isValidPlant({ ...base, photo: 'data:image/jpeg;base64,AAAA' })).toBe(true);
    expect(isValidPlant({ ...base, photo: 'http://situs-lain/gambar.jpg' })).toBe(false);
  });
  it('foto terlalu besar ditolak', () => expect(isValidPlant({ ...base, photo: `data:image/jpeg;base64,${'A'.repeat(150001)}` })).toBe(false));
  it('riwayat dengan entri rusak ditolak', () => expect(isValidPlant({ ...base, history: [{ type: 'lain', date: '2026-01-01' }] })).toBe(false));
});
