import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { daysAgo, formatID, getStatus, isValidISO, nextDate, today } from './dateUtils';

// Waktu dibekukan: 15 Juni 2026 agar hasil tes selalu sama
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 5, 15, 10, 0, 0)); });
afterEach(() => vi.useRealTimers());

const plant = (o = {}) => ({ waterEvery: 3, waterUnit: 'hari', fertEvery: 1, fertUnit: 'bulan', lastWater: '2026-06-15', lastFert: '2026-06-15', ...o });

describe('nextDate', () => {
  it('menambah hari', () => expect(nextDate('2026-06-15', 3, 'hari')).toBe('2026-06-18'));
  it('menambah bulan', () => expect(nextDate('2026-06-15', 2, 'bulan')).toBe('2026-08-15'));
  it('menambah tahun', () => expect(nextDate('2026-06-15', 1, 'tahun')).toBe('2027-06-15'));
  it('akhir bulan: 31 Jan + 1 bulan = 28 Feb', () => expect(nextDate('2026-01-31', 1, 'bulan')).toBe('2026-02-28'));
  it('tahun kabisat: 29 Feb 2024 + 1 tahun = 28 Feb 2025', () => expect(nextDate('2024-02-29', 1, 'tahun')).toBe('2025-02-28'));
});

describe('isValidISO', () => {
  it('menerima tanggal valid', () => expect(isValidISO('2026-06-15')).toBe(true));
  it.each(['', null, undefined, '2026-13-01', '2026-02-30', '15-06-2026', 'abc'])('menolak %p', (v) => expect(isValidISO(v)).toBe(false));
});

describe('formatID & helper', () => {
  it('memformat tanggal Indonesia', () => expect(formatID('2026-06-15')).toBe('15 Juni 2026'));
  it('tanggal tidak valid menjadi tanda minus', () => expect(formatID('')).toBe('-'));
  it('today() mengikuti jam sistem', () => expect(today()).toBe('2026-06-15'));
  it('daysAgo menghitung mundur', () => expect(daysAgo(4)).toBe('2026-06-11'));
});

describe('getStatus', () => {
  it('terlambat (merah)', () => {
    const s = getStatus(plant({ lastWater: '2026-06-10' }), 'water');
    expect(s.diff).toBe(-2);
    expect(s.label).toBe('Terlambat 2 hari');
    expect(s.cls).toContain('red');
  });
  it('jatuh tempo hari ini', () => expect(getStatus(plant({ lastWater: '2026-06-12' }), 'water').label).toBe('Hari ini!'));
  it('besok (kuning)', () => {
    const s = getStatus(plant({ lastWater: '2026-06-13' }), 'water');
    expect(s.label).toBe('Besok');
    expect(s.cls).toContain('yellow');
  });
  it('masih lama (hijau)', () => {
    const s = getStatus(plant({ waterEvery: 5 }), 'water');
    expect(s.label).toBe('5 hari lagi');
    expect(s.cls).toContain('green');
  });
  it('menghitung jadwal pupuk', () => expect(getStatus(plant({ lastFert: '2026-05-15' }), 'fert').label).toBe('Hari ini!'));
  it('data tidak valid tidak membuat error', () => {
    const s = getStatus(plant({ lastWater: '' }), 'water');
    expect(s.label).toBe('Data tidak valid');
    expect(s.next).toBeNull();
  });
});

describe('label jadwal yang jauh', () => {
  it.each([[59, '59 hari lagi'], [60, '2 bulan lagi'], [90, '3 bulan lagi'], [364, '12 bulan lagi'], [365, '1 tahun lagi'], [730, '2 tahun lagi']])('%i hari -> %s', (n, label) => {
    expect(getStatus(plant({ waterEvery: n }), 'water').label).toBe(label);
  });
});
