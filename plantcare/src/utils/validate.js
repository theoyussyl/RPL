import { MAX_INTERVAL, MAX_NAME, MAX_NOTES } from '../constants';
import { isValidISO, today } from './dateUtils';

// Mengembalikan objek error per kolom; objek kosong berarti form valid
export function validate(f, existingNames) {
  const e = {};
  const name = f.name.trim();
  if (!name) e.name = 'Nama wajib diisi.';
  else if (name.length > MAX_NAME) e.name = `Maksimal ${MAX_NAME} karakter.`;
  else if (existingNames.includes(name.toLowerCase())) e.name = 'Nama tanaman sudah ada.';
  if ((f.notes ?? '').length > MAX_NOTES) e.notes = `Maksimal ${MAX_NOTES} karakter.`;
  ['waterEvery', 'fertEvery'].forEach((k) => {
    const n = Number(f[k]);
    if (!Number.isInteger(n) || n < 1 || n > MAX_INTERVAL) e[k] = `Isi bilangan bulat 1–${MAX_INTERVAL}.`;
  });
  ['lastWater', 'lastFert'].forEach((k) => {
    if (!isValidISO(f[k])) e[k] = 'Tanggal wajib diisi.';
    else if (f[k] > today()) e[k] = 'Tidak boleh di masa depan.';
  });
  return e;
}
