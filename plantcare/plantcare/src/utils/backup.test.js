import { describe, expect, it } from 'vitest';
import { buildBackup, parseBackup } from './backup';

const plant = (o = {}) => ({ id: 1, name: 'Tes', emoji: '🌿', waterEvery: 2, waterUnit: 'hari', fertEvery: 1, fertUnit: 'bulan', lastWater: '2026-01-01', lastFert: '2026-01-01', ...o });

describe('buildBackup & parseBackup', () => {
  it('ekspor lalu impor menghasilkan data yang sama', () => {
    const result = parseBackup(buildBackup([plant(), plant({ id: 2, name: 'Dua' })]));
    expect(result.plants.map((p) => p.name)).toEqual(['Tes', 'Dua']);
    expect(result.skipped).toBe(0);
  });
  it('file cadangan memuat penanda aplikasi dan versi', () => {
    expect(JSON.parse(buildBackup([plant()]))).toMatchObject({ app: 'plantcare', version: 1 });
  });
  it('menerima array polos', () => expect(parseBackup(JSON.stringify([plant()])).plants).toHaveLength(1));
  it('melengkapi kolom opsional', () => expect(parseBackup(JSON.stringify([plant()])).plants[0]).toMatchObject({ location: '', history: [] }));
  it('JSON rusak ditolak', () => expect(parseBackup('{bukan json').error).toBeDefined());
  it('format tidak dikenal ditolak', () => expect(parseBackup('{"a":1}').error).toBeDefined());
  it('entri tidak valid dilewati dan dihitung', () => {
    const result = parseBackup(JSON.stringify([plant(), { id: 5, name: 'Rusak' }]));
    expect(result.plants).toHaveLength(1);
    expect(result.skipped).toBe(1);
  });
  it('semua entri tidak valid -> error', () => expect(parseBackup(JSON.stringify([{ foo: 1 }])).error).toBeDefined());
  it('id ganda hanya diambil sekali', () => expect(parseBackup(JSON.stringify([plant(), plant()])).plants).toHaveLength(1));
  it('daftar kosong diterima', () => expect(parseBackup('[]').plants).toEqual([]));
});
