import { expect, test } from '@playwright/test';

const BACKUP_PLANT = {
  id: 1, name: 'Tanaman Impor', emoji: '🌿', waterEvery: 3, waterUnit: 'hari', fertEvery: 1, fertUnit: 'bulan',
  lastWater: '2026-01-01', lastFert: '2026-01-01',
};

// Nama tanaman HANYA di kartu. Daftar pengingat memuat nama yang sama, jadi getByText(nama) bisa cocok ke banyak elemen.
const plantName = (page, name) => page.locator('.card b', { hasText: name });
const plantCard = (page, name) => page.locator('.card').filter({ has: page.locator('b', { hasText: name }) });

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('halaman utama menampilkan 5 data contoh', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'PlantCare' })).toBeVisible();
  await expect(page.getByText('Tanaman Saya (5)')).toBeVisible();
});

test('tambah tanaman lalu data bertahan setelah refresh', async ({ page }) => {
  await page.getByRole('button', { name: '+ Tambah Tanaman' }).click();
  await page.getByLabel('Nama tanaman').fill('Lidah Buaya');
  await page.getByLabel('Lokasi tanaman').selectOption('Balkon');
  await page.getByLabel('Catatan (opsional)').fill('Jangan terlalu banyak air');
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page.getByText('Tanaman Saya (6)')).toBeVisible();
  await page.reload();
  const card = plantCard(page, 'Lidah Buaya');
  await expect(card).toContainText('Balkon');
  await expect(card).toContainText('Jangan terlalu banyak air');
});

test('form menolak nama kosong', async ({ page }) => {
  await page.getByRole('button', { name: '+ Tambah Tanaman' }).click();
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page.getByText('Nama wajib diisi.')).toBeVisible();
});

test('tandai disiram mencatat riwayat, lalu batalkan', async ({ page }) => {
  await page.getByRole('button', { name: '+ Tambah Tanaman' }).click();
  await page.getByLabel('Nama tanaman').fill('Lidah Buaya');
  await page.getByRole('button', { name: 'Simpan' }).click();
  const card = plantCard(page, 'Lidah Buaya');
  await card.getByRole('button', { name: 'Sudah disiram' }).click();
  await expect(page.getByRole('status')).toContainText('Lidah Buaya sudah disiram hari ini');
  await card.locator('summary').click();
  await expect(card.getByText(/Disiram ·/)).toBeVisible();
  await page.getByRole('button', { name: 'Batalkan' }).click();
  await expect(page.getByRole('status')).toHaveCount(0);
  await expect(card.getByText('Belum ada riwayat.')).toBeVisible();
});

test('hapus tanaman dengan konfirmasi', async ({ page }) => {
  const card = plantCard(page, 'Kaktus Mini');
  await card.getByRole('button', { name: /Hapus/ }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Hapus' }).click();
  await expect(page.getByText('Tanaman Saya (4)')).toBeVisible();
  await expect(plantName(page, 'Kaktus Mini')).toHaveCount(0);
});

test('pencarian dan filter lokasi', async ({ page }) => {
  await page.getByRole('searchbox', { name: 'Cari tanaman' }).fill('mawar');
  await expect(plantName(page, 'Mawar Merah')).toBeVisible();
  await expect(plantName(page, 'Monstera')).toHaveCount(0);
  await page.getByRole('searchbox', { name: 'Cari tanaman' }).fill('');
  await page.getByLabel('Filter lokasi').selectOption('Balkon');
  await expect(plantName(page, 'Bonsai Beringin')).toBeVisible();
  await expect(plantName(page, 'Monstera')).toHaveCount(0);
});

test('ekspor dan impor cadangan JSON', async ({ page }) => {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Ekspor JSON' }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/^plantcare-cadangan-\d{4}-\d{2}-\d{2}\.json$/);

  await page.locator('input[type=file][accept*="json"]').setInputFiles({
    name: 'cadangan.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ app: 'plantcare', version: 1, plants: [BACKUP_PLANT] })),
  });
  await page.getByRole('alertdialog').getByRole('button', { name: 'Impor' }).click();
  await expect(page.getByText('Tanaman Saya (1)')).toBeVisible();
  await expect(plantName(page, 'Tanaman Impor')).toBeVisible();
});

test('ganti tema kebun', async ({ page }) => {
  await page.getByRole('button', { name: /Gurun Kaktus/ }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'gurun');
});

test('bisa dibuka offline setelah kunjungan pertama (PWA)', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); // kini dikendalikan service worker, sehingga berkas ikut di-cache
  await page.waitForLoadState('networkidle');
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'PlantCare' })).toBeVisible();
});
