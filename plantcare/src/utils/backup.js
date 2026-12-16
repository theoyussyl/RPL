import { isValidPlant, normalizePlant } from './plants';

export const BACKUP_VERSION = 1;

// Isi file cadangan (JSON) dari daftar tanaman
export const buildBackup = (plants) => JSON.stringify({ app: 'plantcare', version: BACKUP_VERSION, exportedAt: new Date().toISOString(), plants }, null, 2);

// Membaca file cadangan dengan aman. Mengembalikan { plants, skipped } atau { error }.
export function parseBackup(text) {
  let data;
  try { data = JSON.parse(text); } catch { return { error: 'File bukan JSON yang valid.' }; }
  const list = Array.isArray(data) ? data : data?.plants;
  if (!Array.isArray(list)) return { error: 'Format cadangan tidak dikenali.' };
  const seen = new Set();
  const plants = list.filter((p) => isValidPlant(p) && !seen.has(p.id) && seen.add(p.id)).map(normalizePlant);
  if (list.length > 0 && plants.length === 0) return { error: 'Tidak ada data tanaman yang valid di file ini.' };
  return { plants, skipped: list.length - plants.length };
}
