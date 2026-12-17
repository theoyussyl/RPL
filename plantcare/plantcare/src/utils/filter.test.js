import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { filterPlants } from './filter';

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 5, 15, 10, 0, 0)); });
afterEach(() => vi.useRealTimers());

const plant = (o) => ({ emoji: '🌿', waterEvery: 3, waterUnit: 'hari', fertEvery: 1, fertUnit: 'bulan', lastWater: '2026-06-15', lastFert: '2026-06-15', ...o });
const list = [plant({ id: 1, name: 'Monstera' }), plant({ id: 2, name: 'Mawar Merah', lastWater: '2026-06-01' }), plant({ id: 3, name: 'Kaktus' })];

describe('filterPlants', () => {
  it('tanpa filter menampilkan semua', () => expect(filterPlants(list)).toHaveLength(3));
  it('mencari nama tanpa peduli huruf besar/kecil', () => expect(filterPlants(list, 'MAWAR').map((p) => p.id)).toEqual([2]));
  it('spasi di sekitar kata kunci diabaikan', () => expect(filterPlants(list, '  kak ').map((p) => p.id)).toEqual([3]));
  it('hanya yang perlu dirawat', () => expect(filterPlants(list, '', true).map((p) => p.id)).toEqual([2]));
  it('pencarian dan filter digabung', () => expect(filterPlants(list, 'monstera', true)).toEqual([]));
});

describe('filter lokasi', () => {
  const withLoc = [plant({ id: 1, name: 'A', location: 'Balkon' }), plant({ id: 2, name: 'B', location: 'Kamar' }), plant({ id: 3, name: 'C' })];
  it('hanya lokasi yang dipilih', () => expect(filterPlants(withLoc, '', false, 'Balkon').map((p) => p.id)).toEqual([1]));
  it('lokasi kosong menampilkan semua', () => expect(filterPlants(withLoc, '', false, '')).toHaveLength(3));
  it('digabung dengan pencarian', () => expect(filterPlants(withLoc, 'b', false, 'Balkon')).toEqual([]));
});

describe('filter status dan jenis', () => {
  const mix = [plant({ id: 1, name: 'A', kind: 'Cabai' }), plant({ id: 2, name: 'B', status: 'selesai' }), plant({ id: 3, name: 'C', status: 'aktif' })];
  it('mencari berdasarkan jenis', () => expect(filterPlants(mix, 'cab').map((p) => p.id)).toEqual([1]));
  it('status selesai', () => expect(filterPlants(mix, '', false, '', 'selesai').map((p) => p.id)).toEqual([2]));
  it('status aktif (termasuk data lama tanpa status)', () => expect(filterPlants(mix, '', false, '', 'aktif').map((p) => p.id)).toEqual([1, 3]));
});
