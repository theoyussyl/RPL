// Mengecilkan foto (maks. 320 px, JPEG) agar muat di localStorage. Memakai API browser, diuji lewat E2E/manual.
export async function resizeImage(file, max = 320, quality = 0.75) {
  if (!file.type.startsWith('image/')) throw new Error('File harus berupa gambar.');
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  if (bitmap.close) bitmap.close();
  return canvas.toDataURL('image/jpeg', quality);
}
