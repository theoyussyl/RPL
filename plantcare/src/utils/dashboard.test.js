import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { dashboardStats, recentActivity } from './dashboard';

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 5, 15, 10, 0, 0)); });
afterEach(() => vi.useRealTimers());

const siap = { id: 1, name: 'A', quantity: 4, plantedOn: '2026-05-01', harvestDays: 30 };
const selesai = { id: 2, name: 'B', status: 'selesai', plantedOn: '2026-05-01', harvestDays: 30 };
const baru = { id: 3, name: 'C', quantity: 5, plantedOn: '2026-06-10', harvestDays: 90 };

describe('dashboardStats', () => {
  const alerts = [{ type: 'water' }, { type: 'task' }, { type: 'harvest' }];
  const hitung = () => dashboardStats([siap, selesai, baru], alerts);
  it('total dan jumlah batang', () => {
    const s = hitung();
    expect(s.total).toBe(3);
    expect(s.totalQuantity).toBe(10);
  });
  it('sedang ditanam tidak menghitung yang selesai', () => expect(hitung().active).toBe(2));
  it('perawatan hari ini tidak menghitung pengingat panen', () => expect(hitung().careToday).toBe(2));
  it('daftar siap panen hanya yang aktif dan sudah waktunya', () => expect(hitung().ready.map((p) => p.id)).toEqual([1]));
});

describe('recentActivity', () => {
  const p = {
    id: 1, name: 'Cabai',
    history: [{ type: 'task', date: '2026-06-14', label: 'Pemangkasan' }],
    growth: [{ id: 1, date: '2026-06-12', height: 30, leaves: null, note: '' }],
    harvests: [{ id: 1, date: '2026-06-14', amount: 1.5, unit: 'kg', quality: 'Cukup' }, { id: 2, date: '2026-06-13', amount: 2, unit: 'kg', quality: '' }],
  };
  it('terbaru di atas dan dibatasi jumlahnya', () => {
    const a = recentActivity([p], 3);
    expect(a).toHaveLength(3);
    expect(a.map((x) => x.date)).toEqual(['2026-06-14', '2026-06-14', '2026-06-13']);
  });
  it('memuat nama tanaman dan deskripsi', () => {
    const a = recentActivity([p], 10);
    expect(a.find((x) => x.text === 'Pemangkasan').plantName).toBe('Cabai');
    expect(a.some((x) => x.text === 'Pertumbuhan: tinggi 30 cm')).toBe(true);
    expect(a.some((x) => x.text === 'Panen 1.5 kg (Cukup)')).toBe(true);
  });
  it('setiap aktivitas punya key unik', () => {
    const keys = recentActivity([p], 10).map((x) => x.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
  it('tanpa data menghasilkan daftar kosong', () => expect(recentActivity([{ id: 1, name: 'X' }])).toEqual([]));
});