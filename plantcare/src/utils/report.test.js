import { describe, expect, it } from 'vitest';
import { buildFullReport, buildReport, describeGrowth, describeHarvest, describeHistory, hasHarvestData } from './report';

const p1 = {
  id: 1, name: 'Cabai', quantity: 3, kind: 'Sayuran', plantedOn: '2026-05-01', harvestDays: 30, status: 'aktif', location: 'Kebun',
  history: [{ type: 'water', date: '2026-06-10' }, { type: 'fert', date: '2026-06-12', fertilizer: 'NPK', amount: 5, unit: 'gram' }, { type: 'task', date: '2026-06-14', label: 'Pemangkasan' }],
  growth: [{ id: 1, date: '2026-06-05', height: 20, leaves: 6, note: 'Sehat' }, { id: 2, date: '2026-06-12', height: 30.5, leaves: null, note: '' }],
  harvests: [{ id: 1, date: '2026-06-13', amount: 2, unit: 'kg', quality: 'Baik', note: '' }, { id: 2, date: '2026-06-14', amount: 1.5, unit: 'kg', quality: 'Cukup', note: 'Kecil' }],
};
const p2 = {
  id: 2, name: 'Tomat',
  history: [{ type: 'fert', date: '2026-06-01', fertilizer: 'NPK', amount: 3, unit: 'gram' }],
  harvests: [{ id: 1, date: '2026-06-02', amount: 10, unit: 'buah', quality: '', note: '' }],
};

describe('deskripsi kejadian', () => {
  it('penyiraman', () => expect(describeHistory({ type: 'water' })).toBe('Penyiraman'));
  it('pemupukan lengkap', () => expect(describeHistory({ type: 'fert', fertilizer: 'NPK', amount: 5, unit: 'gram' })).toBe('Pemupukan (NPK, 5 gram)'));
  it('pemupukan hanya jenis', () => expect(describeHistory({ type: 'fert', fertilizer: 'NPK' })).toBe('Pemupukan (NPK)'));
  it('pemupukan tanpa detail', () => expect(describeHistory({ type: 'fert' })).toBe('Pemupukan'));
  it('perawatan lain dengan dan tanpa label', () => {
    expect(describeHistory({ type: 'task', label: 'Pemangkasan' })).toBe('Pemangkasan');
    expect(describeHistory({ type: 'task' })).toBe('Perawatan lain');
  });
  it('pertumbuhan', () => expect(describeGrowth({ height: 20, leaves: 6, note: 'Sehat' })).toBe('tinggi 20 cm, 6 daun, Sehat'));
  it('pertumbuhan dengan foto', () => {
    expect(describeGrowth({ height: 20, photo: 'data:image/jpeg;base64,AA' })).toBe('tinggi 20 cm (+foto)');
    expect(describeGrowth({ photo: 'data:image/jpeg;base64,AA' })).toBe('Foto perkembangan');
  });
  it('panen', () => expect(describeHarvest({ amount: 2, unit: 'kg', quality: 'Baik' })).toBe('Panen 2 kg (Baik)'));
});

describe('buildReport', () => {
  it('riwayat perawatan: gabungan semua tanaman, terbaru di atas', () => {
    const r = buildReport([p1, p2], 'perawatan');
    expect(r.rows).toHaveLength(4);
    expect(r.rows[0]).toEqual(['14 Juni 2026', 'Cabai', 'Pemangkasan']);
  });
  it('filter satu tanaman', () => expect(buildReport([p1, p2], 'perawatan', '2').rows).toHaveLength(1));
  it('riwayat pupuk dengan total per jenis', () => {
    const r = buildReport([p1, p2], 'pupuk');
    expect(r.rows).toHaveLength(2);
    expect(r.summary[0]).toContain('2 kali pemupukan');
    expect(r.summary[0]).toContain('NPK (gram): 8');
  });
  it('laporan panen dengan total per satuan', () => {
    const r = buildReport([p1, p2], 'panen');
    expect(r.rows).toHaveLength(3);
    expect(r.summary[0]).toBe('3 kali panen. Total: 3.5 kg, 10 buah');
    expect(r.rows[0]).toEqual(['14 Juni 2026', 'Cabai', '1.5 kg', 'Cukup', 'Kecil']);
  });
  it('riwayat pertumbuhan memakai tanda minus untuk data kosong', () => {
    const r = buildReport([p1], 'pertumbuhan');
    expect(r.rows[0]).toEqual(['12 Juni 2026', 'Cabai', '30.5', '-', '-', '-']);
  });
  it('tanpa data tetap menghasilkan tabel kosong', () => expect(buildReport([], 'panen').rows).toEqual([]));
});

describe('buildFullReport', () => {
  const full = buildFullReport([p1, p2]);
  it('berisi lima bagian berurutan', () => {
    expect(full.title).toBe('Laporan PlantCare');
    expect(full.sections.map((s) => s.title)).toEqual(['Daftar tanaman', 'Riwayat perawatan', 'Riwayat pertumbuhan', 'Riwayat pupuk', 'Laporan panen']);
  });
  it('ringkasan tanaman memuat estimasi panen dan status', () => {
    expect(full.sections[0].rows[0]).toEqual(['Cabai', 'Sayuran', '3', 'Kebun', '1 Mei 2026', '31 Mei 2026', 'Sedang ditanam']);
    expect(full.sections[0].rows[1][2]).toBe('1');
  });
});

describe('laporan tanpa data panen', () => {
  const hias = [{ id: 1, name: 'Monstera', history: [{ type: 'water', date: '2026-06-10' }] }];
  it('hasHarvestData benar untuk tanaman yang dipanen dan salah untuk tanaman hias', () => {
    expect(hasHarvestData([p1])).toBe(true);
    expect(hasHarvestData(hias)).toBe(false);
  });
  it('laporan lengkap tanpa bagian panen dan tanpa kolom estimasi', () => {
    const full = buildFullReport(hias);
    expect(full.sections.map((s) => s.title)).toEqual(['Daftar tanaman', 'Riwayat perawatan', 'Riwayat pertumbuhan', 'Riwayat pupuk']);
    expect(full.sections[0].head).not.toContain('Estimasi panen');
  });
});
