import { MAX_HARVEST_DAYS, MAX_INTERVAL, MAX_NAME, MAX_NOTES, MAX_QUANTITY } from '../constants';
import { isValidISO, today } from './dateUtils';

const blank = (v) => v === undefined || v === null || v === '';

// Mengembalikan objek error per kolom; objek kosong berarti form valid
export function validate(f, existingNames) {
  const e = {};
  const name = f.name.trim();
  if (!name) e.name = 'Nama wajib diisi.';
  else if (name.length > MAX_NAME) e.name = `Maksimal ${MAX_NAME} karakter.`;
  else if (existingNames.includes(name.toLowerCase())) e.name = 'Nama tanaman sudah ada.';
  if ((f.notes ?? '').length > MAX_NOTES) e.notes = `Maksimal ${MAX_NOTES} karakter.`;
  if ((f.kind ?? '').length > MAX_NAME) e.kind = `Maksimal ${MAX_NAME} karakter.`;
  if ((f.fertilizerType ?? '').length > MAX_NAME) e.fertilizerType = `Maksimal ${MAX_NAME} karakter.`;
  ['waterEvery', 'fertEvery'].forEach((k) => {
    const n = Number(f[k]);
    if (!Number.isInteger(n) || n < 1 || n > MAX_INTERVAL) e[k] = `Isi bilangan bulat 1–${MAX_INTERVAL}.`;
  });
  ['lastWater', 'lastFert'].forEach((k) => {
    if (!isValidISO(f[k])) e[k] = 'Tanggal wajib diisi.';
    else if (f[k] > today()) e[k] = 'Tidak boleh di masa depan.';
  });
  if (!blank(f.quantity)) {
    const q = Number(f.quantity);
    if (!Number.isInteger(q) || q < 1 || q > MAX_QUANTITY) e.quantity = `Isi bilangan bulat 1–${MAX_QUANTITY}.`;
  }
  if (!blank(f.plantedOn)) {
    if (!isValidISO(f.plantedOn)) e.plantedOn = 'Tanggal tidak valid.';
    else if (f.plantedOn > today()) e.plantedOn = 'Tidak boleh di masa depan.';
  }
  // Umur panen hanya diperiksa untuk tanaman yang bisa dipanen
  const harvestable = f.harvestable ?? !blank(f.harvestDays);
  if (harvestable && !blank(f.harvestDays)) {
    const d = Number(f.harvestDays);
    if (!Number.isInteger(d) || d < 1 || d > MAX_HARVEST_DAYS) e.harvestDays = `Isi 1–${MAX_HARVEST_DAYS} hari.`;
    else if (blank(f.plantedOn)) e.plantedOn = 'Isi tanggal tanam agar estimasi panen bisa dihitung.';
  }
  if (!blank(f.fertilizerAmount)) {
    const a = Number(f.fertilizerAmount);
    if (!Number.isFinite(a) || a < 0 || a > 100000) e.fertilizerAmount = 'Isi angka 0–100000.';
  }
  return e;
}
