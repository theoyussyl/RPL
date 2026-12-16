import { describe, expect, it } from 'vitest';
import { resolveSync } from './sync';

const plant = (o = {}) => ({ id: 1, name: 'Tes', emoji: '🌿', waterEvery: 2, waterUnit: 'hari', fertEvery: 1, fertUnit: 'bulan', lastWater: '2026-01-01', lastFert: '2026-01-01', ...o });
const local = [plant({ id: 9, name: 'Lokal' })];

describe('resolveSync', () => {
  it('cloud kosong (null) -> pakai lokal dan unggah', () => expect(resolveSync(local, null)).toMatchObject({ useRemote: false, upload: true, list: local }));
  it('cloud array kosong -> pakai lokal dan unggah', () => expect(resolveSync(local, []).upload).toBe(true));
  it('cloud berisi data -> cloud menang, tidak perlu unggah', () => {
    const r = resolveSync(local, [plant({ name: 'Cloud' })]);
    expect(r.useRemote).toBe(true);
    expect(r.upload).toBe(false);
    expect(r.list[0].name).toBe('Cloud');
  });
  it('cloud berisi data rusak semua -> pakai lokal', () => expect(resolveSync(local, [{ x: 1 }]).useRemote).toBe(false));
  it('data cloud dilengkapi kolom opsional', () => expect(resolveSync(local, [plant()]).list[0].history).toEqual([]));
});
