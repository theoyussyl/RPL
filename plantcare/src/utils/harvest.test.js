import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { harvestDaysLeft, harvestEstimate, isReadyToHarvest } from './harvest';

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 5, 15, 10, 0, 0)); });
afterEach(() => vi.useRealTimers());

describe('estimasi panen', () => {
  it('tanggal tanam + umur panen', () => expect(harvestEstimate({ plantedOn: '2026-06-01', harvestDays: 30 })).toBe('2026-07-01'));
  it.each([{}, { plantedOn: '2026-06-01' }, { harvestDays: 30 }, { plantedOn: '', harvestDays: 30 }, { plantedOn: '2026-06-01', harvestDays: 0 }, { plantedOn: '2026-06-01', harvestDays: null }])('null untuk data tidak lengkap %j', (p) => {
    expect(harvestEstimate(p)).toBeNull();
  });
  it('selisih hari ke estimasi', () => expect(harvestDaysLeft({ plantedOn: '2026-06-01', harvestDays: 19 })).toBe(5));
  it('selisih null tanpa estimasi', () => expect(harvestDaysLeft({})).toBeNull());
});

describe('siap panen', () => {
  const base = { plantedOn: '2026-05-01', harvestDays: 30 };
  it('true bila estimasi sudah lewat', () => expect(isReadyToHarvest(base)).toBe(true));
  it('true tepat pada hari estimasi', () => expect(isReadyToHarvest({ plantedOn: '2026-05-16', harvestDays: 30 })).toBe(true));
  it('false bila estimasi belum tiba', () => expect(isReadyToHarvest({ plantedOn: '2026-06-01', harvestDays: 60 })).toBe(false));
  it('false untuk tanaman selesai', () => expect(isReadyToHarvest({ ...base, status: 'selesai' })).toBe(false));
  it('false tanpa data estimasi', () => expect(isReadyToHarvest({})).toBe(false));
});

describe('opsi bisa dipanen', () => {
  const data = { plantedOn: '2026-05-01', harvestDays: 30 };
  it('tanaman yang ditandai tidak dipanen tidak punya estimasi', () => expect(harvestEstimate({ ...data, harvestable: false })).toBeNull());
  it('tanaman yang ditandai tidak dipanen tidak pernah siap panen', () => expect(isReadyToHarvest({ ...data, harvestable: false })).toBe(false));
  it('ditandai bisa dipanen tanpa umur panen: tidak ada estimasi', () => expect(harvestEstimate({ harvestable: true, plantedOn: '2026-05-01' })).toBeNull());
  it('ditandai bisa dipanen dengan data lengkap: ada estimasi', () => expect(harvestEstimate({ ...data, harvestable: true })).toBe('2026-05-31'));
});
