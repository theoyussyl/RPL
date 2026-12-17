import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { validate } from './validate';

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 5, 15, 10, 0, 0)); });
afterEach(() => vi.useRealTimers());

const form = (o = {}) => ({ name: 'Lidah Buaya', emoji: '🌿', waterEvery: 3, waterUnit: 'hari', fertEvery: 1, fertUnit: 'bulan', lastWater: '2026-06-10', lastFert: '2026-06-01', ...o });

describe('validate form tanaman', () => {
  it('form benar tidak punya error', () => expect(validate(form(), [])).toEqual({}));
  it('nama kosong ditolak', () => expect(validate(form({ name: '' }), []).name).toBeDefined());
  it('nama hanya spasi ditolak', () => expect(validate(form({ name: '   ' }), []).name).toBeDefined());
  it('nama duplikat ditolak (tidak peka huruf besar/kecil)', () => expect(validate(form({ name: 'Monstera' }), ['monstera']).name).toBeDefined());
  it.each([0, -1, 1.5, '', 1000, 'abc'])('interval %p ditolak', (v) => expect(validate(form({ waterEvery: v }), []).waterEvery).toBeDefined());
  it.each([1, 30, 999])('interval %p diterima', (v) => expect(validate(form({ fertEvery: v }), []).fertEvery).toBeUndefined());
  it('tanggal kosong ditolak', () => expect(validate(form({ lastWater: '' }), []).lastWater).toBeDefined());
  it('tanggal masa depan ditolak', () => expect(validate(form({ lastFert: '2026-06-16' }), []).lastFert).toBeDefined());
  it('tanggal hari ini diterima', () => expect(validate(form({ lastWater: '2026-06-15' }), []).lastWater).toBeUndefined());
});

describe('panjang nama', () => {
  it('40 karakter diterima', () => expect(validate(form({ name: 'a'.repeat(40) }), []).name).toBeUndefined());
  it('41 karakter ditolak', () => expect(validate(form({ name: 'a'.repeat(41) }), []).name).toBeDefined());
});

describe('catatan', () => {
  it('200 karakter diterima', () => expect(validate(form({ notes: 'a'.repeat(200) }), []).notes).toBeUndefined());
  it('201 karakter ditolak', () => expect(validate(form({ notes: 'a'.repeat(201) }), []).notes).toBeDefined());
  it('catatan kosong atau tidak ada diterima', () => expect(validate(form(), []).notes).toBeUndefined());
});

describe('data penanaman', () => {
  it.each([0, -1, 1.5, 100000])('jumlah tanaman %p ditolak', (v) => expect(validate(form({ quantity: v }), []).quantity).toBeDefined());
  it.each(['', 1, 500])('jumlah tanaman %p diterima', (v) => expect(validate(form({ quantity: v }), []).quantity).toBeUndefined());
  it('umur panen tanpa tanggal tanam ditolak', () => expect(validate(form({ harvestDays: 90, plantedOn: '' }), []).plantedOn).toBeDefined());
  it('umur panen dengan tanggal tanam diterima', () => expect(validate(form({ harvestDays: 90, plantedOn: '2026-05-01' }), [])).toEqual({}));
  it.each([0, 1.5, 4000])('umur panen %p ditolak', (v) => expect(validate(form({ harvestDays: v, plantedOn: '2026-05-01' }), []).harvestDays).toBeDefined());
  it('tanggal tanam di masa depan ditolak', () => expect(validate(form({ plantedOn: '2026-06-16' }), []).plantedOn).toBeDefined());
  it('jumlah pupuk negatif ditolak', () => expect(validate(form({ fertilizerAmount: -1 }), []).fertilizerAmount).toBeDefined());
  it('jumlah pupuk 0 atau kosong diterima', () => {
    expect(validate(form({ fertilizerAmount: 0 }), []).fertilizerAmount).toBeUndefined();
    expect(validate(form({ fertilizerAmount: '' }), []).fertilizerAmount).toBeUndefined();
  });
});

describe('umur panen mengikuti opsi bisa dipanen', () => {
  it('tidak diperiksa bila tanaman tidak dipanen', () => expect(validate(form({ harvestable: false, harvestDays: 0 }), []).harvestDays).toBeUndefined());
  it('diperiksa bila tanaman bisa dipanen', () => expect(validate(form({ harvestable: true, harvestDays: 0, plantedOn: '2026-05-01' }), []).harvestDays).toBeDefined());
  it('bisa dipanen tanpa umur panen boleh', () => expect(validate(form({ harvestable: true, harvestDays: '' }), [])).toEqual({}));
});
