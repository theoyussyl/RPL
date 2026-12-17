import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildAlerts, isDue, sortByUrgency } from './reminders';

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 5, 15, 10, 0, 0)); });
afterEach(() => vi.useRealTimers());

const plant = (o = {}) => ({ id: 1, name: 'Monstera', emoji: '🌿', waterEvery: 3, waterUnit: 'hari', fertEvery: 1, fertUnit: 'bulan', lastWater: '2026-06-15', lastFert: '2026-06-15', ...o });

describe('buildAlerts', () => {
  it('tidak ada pengingat bila semua aman', () => expect(buildAlerts([plant()])).toEqual([]));
  it('pengingat siram terlambat', () => {
    const a = buildAlerts([plant({ lastWater: '2026-06-10' })]);
    expect(a).toHaveLength(1);
    expect(a[0].key).toBe('1-w');
    expect(a[0].text).toContain('terlambat 2 hari');
  });
  it('pengingat pupuk jatuh tempo hari ini', () => {
    const a = buildAlerts([plant({ lastFert: '2026-05-15' })]);
    expect(a[0].key).toBe('1-f');
    expect(a[0].type).toBe('fert');
    expect(a[0].text).toContain('perlu dipupuk hari ini');
  });
});

describe('sortByUrgency', () => {
  it('yang paling terlambat berada paling atas dan data asli tidak berubah', () => {
    const aman = plant({ id: 1 });
    const telat = plant({ id: 2, lastWater: '2026-06-01' });
    const input = [aman, telat];
    expect(sortByUrgency(input).map((p) => p.id)).toEqual([2, 1]);
    expect(input.map((p) => p.id)).toEqual([1, 2]);
  });
});

describe('isDue', () => {
  it('false bila masih lama', () => expect(isDue(plant())).toBe(false));
  it('true bila siram sudah terlambat', () => expect(isDue(plant({ lastWater: '2026-06-01' }))).toBe(true));
  it('true bila pupuk jatuh tempo hari ini', () => expect(isDue(plant({ lastFert: '2026-05-15' }))).toBe(true));
});

describe('perawatan lain, panen, dan tanaman selesai', () => {
  const task = { id: 1, name: 'Pemangkasan', every: 1, unit: 'bulan', last: '2026-05-01' };
  it('pengingat perawatan lain yang terlambat', () => {
    const a = buildAlerts([plant({ tasks: [task] })]);
    expect(a).toHaveLength(1);
    expect(a[0]).toMatchObject({ key: '1-t-1', type: 'task' });
    expect(a[0].text).toContain('Pemangkasan');
    expect(a[0].text).toContain('terlambat');
  });
  it('pengingat siap panen', () => {
    const a = buildAlerts([plant({ plantedOn: '2026-05-01', harvestDays: 30 })]);
    expect(a).toEqual([expect.objectContaining({ key: '1-h', type: 'harvest' })]);
  });
  it('tanaman selesai tidak menghasilkan pengingat', () => {
    expect(buildAlerts([plant({ status: 'selesai', lastWater: '2026-01-01', tasks: [task] })])).toEqual([]);
  });
  it('isDue true bila perawatan lain terlambat', () => expect(isDue(plant({ tasks: [task] }))).toBe(true));
  it('isDue false untuk tanaman selesai', () => expect(isDue(plant({ status: 'selesai', lastWater: '2026-01-01' }))).toBe(false));
  it('tanaman selesai berada paling bawah', () => {
    const selesai = plant({ id: 1, status: 'selesai', lastWater: '2026-01-01' });
    const aktif = plant({ id: 2 });
    expect(sortByUrgency([selesai, aktif]).map((p) => p.id)).toEqual([2, 1]);
  });
});
