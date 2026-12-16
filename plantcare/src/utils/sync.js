import { isValidPlant, normalizePlant } from './plants';

// Menentukan data mana yang dipakai saat pertama masuk akun:
// bila di cloud sudah ada data valid, cloud menang; bila kosong, data lokal diunggah.
export function resolveSync(local, remote) {
  const valid = Array.isArray(remote) ? remote.filter(isValidPlant).map(normalizePlant) : [];
  if (valid.length === 0) return { list: local, useRemote: false, upload: true };
  return { list: valid, useRemote: true, upload: false };
}
