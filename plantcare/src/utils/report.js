import { formatID } from './dateUtils';
import { harvestEstimate } from './harvest';
import { canHarvest, isActive } from './plants';

export const REPORT_KINDS = {
  perawatan: 'Riwayat perawatan',
  pertumbuhan: 'Riwayat pertumbuhan',
  panen: 'Laporan panen',
  pupuk: 'Riwayat pupuk',
};

const num = (n) => String(Number(Number(n).toFixed(2))); // 5.50 -> "5.5"
const sumBy = (items, keyFn) => {
  const totals = new Map();
  items.forEach((it) => { const k = keyFn(it); totals.set(k, (totals.get(k) ?? 0) + it.amount); });
  return [...totals.entries()];
};
const forPlants = (plants, plantId) => (plantId ? plants.filter((p) => String(p.id) === String(plantId)) : plants);
const byDateDesc = (a, b) => b.date.localeCompare(a.date);

/* ---------- deskripsi satu kejadian (dipakai laporan dan aktivitas terbaru) ---------- */
export function describeHistory(h) {
  if (h.type === 'water') return 'Penyiraman';
  if (h.type === 'task') return h.label || 'Perawatan lain';
  const detail = [h.fertilizer, h.amount > 0 ? `${num(h.amount)} ${h.unit ?? ''}`.trim() : ''].filter(Boolean).join(', ');
  return detail ? `Pemupukan (${detail})` : 'Pemupukan';
}
export function describeGrowth(g) {
  const parts = [];
  if (g.height != null) parts.push(`tinggi ${num(g.height)} cm`);
  if (g.leaves != null) parts.push(`${g.leaves} daun`);
  if (g.note) parts.push(g.note);
  const text = parts.join(', ') || 'Foto perkembangan';
  return g.photo && parts.length ? `${text} (+foto)` : text;
}
export const describeHarvest = (h) => `Panen ${num(h.amount)} ${h.unit}${h.quality ? ` (${h.quality})` : ''}`;

/* ---------- satu laporan ---------- */
export function buildReport(plants, kind, plantId = '') {
  const list = forPlants(plants, plantId);
  const title = REPORT_KINDS[kind];

  if (kind === 'pertumbuhan') {
    const rows = list.flatMap((p) => (p.growth ?? []).map((g) => ({ date: g.date, name: p.name, g }))).sort(byDateDesc);
    return {
      kind, title, head: ['Tanggal', 'Tanaman', 'Tinggi (cm)', 'Jumlah daun', 'Catatan', 'Foto'], summary: [`${rows.length} catatan pertumbuhan`],
      rows: rows.map((r) => [formatID(r.date), r.name, r.g.height != null ? num(r.g.height) : '-', r.g.leaves != null ? String(r.g.leaves) : '-', r.g.note || '-', r.g.photo ? 'Ya' : '-']),
    };
  }

  if (kind === 'panen') {
    const items = list.flatMap((p) => (p.harvests ?? []).map((h) => ({ ...h, name: p.name }))).sort(byDateDesc);
    const totals = sumBy(items, (h) => h.unit).map(([unit, total]) => `${num(total)} ${unit}`);
    return {
      kind, title, head: ['Tanggal', 'Tanaman', 'Jumlah', 'Kualitas', 'Catatan'],
      summary: [`${items.length} kali panen${totals.length ? `. Total: ${totals.join(', ')}` : ''}`],
      rows: items.map((h) => [formatID(h.date), h.name, `${num(h.amount)} ${h.unit}`, h.quality || '-', h.note || '-']),
    };
  }

  if (kind === 'pupuk') {
    const items = list.flatMap((p) => (p.history ?? []).filter((h) => h.type === 'fert').map((h) => ({ ...h, name: p.name }))).sort(byDateDesc);
    const totals = sumBy(items.filter((h) => h.amount > 0), (h) => `${h.fertilizer || 'Tanpa nama'} (${h.unit})`).map(([k, total]) => `${k}: ${num(total)}`);
    return {
      kind, title, head: ['Tanggal', 'Tanaman', 'Jenis pupuk', 'Jumlah'],
      summary: [`${items.length} kali pemupukan${totals.length ? `. Total: ${totals.join('; ')}` : ''}`],
      rows: items.map((h) => [formatID(h.date), h.name, h.fertilizer || '-', h.amount > 0 ? `${num(h.amount)} ${h.unit ?? ''}`.trim() : '-']),
    };
  }

  // perawatan (default)
  const items = list.flatMap((p) => (p.history ?? []).map((h) => ({ date: h.date, name: p.name, h }))).sort(byDateDesc);
  return {
    kind: 'perawatan', title: REPORT_KINDS.perawatan, head: ['Tanggal', 'Tanaman', 'Kegiatan'], summary: [`${items.length} kegiatan tercatat`],
    rows: items.map((r) => [formatID(r.date), r.name, describeHistory(r.h)]),
  };
}

// Ada tanaman yang dipanen atau punya catatan panen? Bila tidak, bagian panen disembunyikan.
export const hasHarvestData = (plants) => plants.some((p) => canHarvest(p) || (p.harvests ?? []).length > 0);

/* ---------- laporan lengkap (semua bagian) untuk ekspor PDF ---------- */
export function buildFullReport(plants) {
  const harvest = hasHarvestData(plants);
  const overview = {
    kind: 'ringkasan', title: 'Daftar tanaman', summary: [`${plants.length} tanaman terdaftar`],
    head: ['Tanaman', 'Jenis', 'Jumlah', 'Lokasi', 'Tanggal tanam', ...(harvest ? ['Estimasi panen'] : []), 'Status'],
    rows: plants.map((p) => [p.name, p.kind || '-', String(p.quantity ?? 1), p.location || '-', p.plantedOn ? formatID(p.plantedOn) : '-',
      ...(harvest ? [harvestEstimate(p) ? formatID(harvestEstimate(p)) : '-'] : []), isActive(p) ? 'Sedang ditanam' : 'Selesai']),
  };
  const kinds = ['perawatan', 'pertumbuhan', 'pupuk', ...(harvest ? ['panen'] : [])];
  return { title: 'Laporan PlantCare', sections: [overview, ...kinds.map((k) => buildReport(plants, k))] };
}
