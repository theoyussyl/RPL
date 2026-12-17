// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as store from './storage';

const valid = (o = {}) => ({ id: 10, name: 'Tes', emoji: '🌿', waterEvery: 2, waterUnit: 'hari', fertEvery: 1, fertUnit: 'bulan', lastWater: '2026-01-01', lastFert: '2026-01-01', ...o });

beforeEach(() => localStorage.clear());

describe('simpan dan muat', () => {
  it('data kosong menghasilkan 5 tanaman contoh', () => expect(store.getPlants()).toHaveLength(5));
  it('savePlants lalu getPlants mengembalikan data yang sama', () => {
    store.savePlants([valid(), valid({ id: 11, name: 'Dua' })]);
    expect(store.getPlants().map((p) => p.name)).toEqual(['Tes', 'Dua']);
  });
  it('daftar kosong (semua dihapus) tetap kosong, bukan diisi ulang', () => {
    localStorage.setItem(store.PLANTS_KEY, '[]');
    expect(store.getPlants()).toEqual([]);
  });
});

describe('penyimpanan penuh', () => {
  it('savePlants mengembalikan true bila berhasil', () => expect(store.savePlants([valid()])).toBe(true));
  it('savePlants mengembalikan false bila penyimpanan penuh', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota'); });
    expect(store.savePlants([valid()])).toBe(false);
    spy.mockRestore();
  });
});

describe('ketahanan terhadap data rusak', () => {
  it('JSON rusak -> data contoh', () => {
    localStorage.setItem(store.PLANTS_KEY, 'bukan json');
    expect(store.getPlants()).toHaveLength(5);
  });
  it('bukan array -> data contoh', () => {
    localStorage.setItem(store.PLANTS_KEY, '{"a":1}');
    expect(store.getPlants()).toHaveLength(5);
  });
  it('entri tidak valid dibuang, yang valid dipertahankan', () => {
    localStorage.setItem(store.PLANTS_KEY, JSON.stringify([valid(), { id: 2, name: 'Rusak' }, valid({ id: 3, lastWater: '' })]));
    expect(store.getPlants()).toHaveLength(1);
  });
  it('semua entri tidak valid -> data contoh', () => {
    localStorage.setItem(store.PLANTS_KEY, JSON.stringify([{ foo: 1 }]));
    expect(store.getPlants()).toHaveLength(5);
  });
});

describe('tema & catatan notifikasi', () => {
  it('tema default hutan', () => expect(store.getTheme()).toBe('hutan'));
  it('menyimpan tema', () => { store.saveTheme('gurun'); expect(store.getTheme()).toBe('gurun'); });
  it('tema tidak dikenal -> hutan', () => { store.saveTheme('neon'); expect(store.getTheme()).toBe('hutan'); });
  it('catatan notifikasi rusak -> objek kosong', () => {
    localStorage.setItem('plantcare-notified', '[1,2]');
    expect(store.getNotified()).toEqual({});
  });
});
