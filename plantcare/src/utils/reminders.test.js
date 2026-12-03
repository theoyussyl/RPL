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
