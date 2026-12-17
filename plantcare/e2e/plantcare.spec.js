import { expect, test } from '@playwright/test';

const BACKUP_PLANT = {
  id: 1, name: 'Tanaman Impor', emoji: '🌿', waterEvery: 3, waterUnit: 'hari', fertEvery: 1, fertUnit: 'bulan',
  lastWater: '2026-01-01', lastFert: '2026-01-01',
};

// Nama tanaman HANYA di kartu. Daftar pengingat memuat nama yang sama, jadi getByText(nama) bisa cocok ke banyak elemen.
const plantName = (page, name) => page.locator('.card b', { hasText: name });
const plantCard = (page, name) => page.locator('.card').filter({ has: page.locator('b', { hasText: name }) });
const openTab = (page, name) => page.getByRole('tab', { name }).click();
const detailOf = (page, name) => page.getByRole('dialog', { name: `Detail ${name}` });

async function addPlant(page, name) {
  await openTab(page, 'Tanaman');
  await page.getByRole('button', { name: '+ Tambah Tanaman' }).click();
  await page.getByLabel('Nama tanaman').fill(name);
  await page.getByRole('button', { name: 'Simpan' }).click();
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('dashboard menampilkan ringkasan, jadwal, siap panen, dan aktivitas', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'PlantCare' })).toBeVisible();
  await expect(page.getByText('Total tanaman')).toBeVisible();
  await expect(page.getByRole('heading', { name: /Jadwal perawatan hari ini/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Tanaman siap panen/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Aktivitas terbaru/ })).toBeVisible();
  await expect(page.getByText(/estimasi panen/)).toBeVisible();
});

test('halaman Tanaman menampilkan 5 data contoh', async ({ page }) => {
  await openTab(page, 'Tanaman');
  await expect(page.getByText('Tanaman Saya (5)')).toBeVisible();
});

test('tambah tanaman lengkap lalu data bertahan setelah refresh', async ({ page }) => {
  await openTab(page, 'Tanaman');
  await page.getByRole('button', { name: '+ Tambah Tanaman' }).click();
  await page.getByLabel('Nama tanaman').fill('Lidah Buaya');
  await page.getByLabel('Jenis tanaman').fill('Aloe');
  await page.getByLabel('Lokasi tanaman').selectOption('Balkon');
  await page.getByLabel('Catatan (opsional)').fill('Jangan terlalu banyak air');
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page.getByText('Tanaman Saya (6)')).toBeVisible();
  await page.reload();
  await openTab(page, 'Tanaman');
  const card = plantCard(page, 'Lidah Buaya');
  await expect(card).toContainText('Balkon');
  await expect(card).toContainText('Aloe');
  await expect(card).toContainText('Jangan terlalu banyak air');
});

test('form menolak nama kosong', async ({ page }) => {
  await openTab(page, 'Tanaman');
  await page.getByRole('button', { name: '+ Tambah Tanaman' }).click();
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page.getByText('Nama wajib diisi.')).toBeVisible();
});

test('tandai disiram mencatat riwayat, lalu batalkan', async ({ page }) => {
  await addPlant(page, 'Lidah Buaya');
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
  await openTab(page, 'Tanaman');
  await plantCard(page, 'Kaktus Mini').getByRole('button', { name: /Hapus/ }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Hapus' }).click();
  await expect(page.getByText('Tanaman Saya (4)')).toBeVisible();
  await expect(plantName(page, 'Kaktus Mini')).toHaveCount(0);
});

test('pencarian dan filter lokasi', async ({ page }) => {
  await openTab(page, 'Tanaman');
  await page.getByRole('searchbox', { name: 'Cari tanaman' }).fill('mawar');
  await expect(plantName(page, 'Mawar Merah')).toBeVisible();
  await expect(plantName(page, 'Monstera')).toHaveCount(0);
  await page.getByRole('searchbox', { name: 'Cari tanaman' }).fill('');
  await page.getByLabel('Filter lokasi').selectOption('Balkon');
  await expect(plantName(page, 'Bonsai Beringin')).toBeVisible();
  await expect(plantName(page, 'Monstera')).toHaveCount(0);
});

test('catat pertumbuhan: tinggi, daun, catatan, dan grafik', async ({ page }) => {
  await openTab(page, 'Tanaman');
  await plantCard(page, 'Monstera').getByRole('button', { name: /Detail/ }).click();
  const dialog = detailOf(page, 'Monstera');
  await dialog.getByLabel('Tinggi (cm)').fill('25');
  await dialog.getByLabel('Jumlah daun').fill('8');
  await dialog.getByLabel('Catatan kondisi').fill('Daun segar');
  await dialog.getByRole('button', { name: 'Catat pertumbuhan' }).click();
  await expect(dialog).toContainText('tinggi 25 cm');
  await expect(dialog.getByRole('img', { name: /Grafik Tinggi tanaman/ })).toBeVisible();
});

test('catat pemupukan: jenis dan jumlah pupuk masuk riwayat', async ({ page }) => {
  await openTab(page, 'Tanaman');
  await plantCard(page, 'Monstera').getByRole('button', { name: /Detail/ }).click();
  const dialog = detailOf(page, 'Monstera');
  await dialog.getByRole('tab', { name: 'Pupuk' }).click();
  await dialog.getByLabel('Jenis pupuk').fill('Kompos');
  await dialog.getByLabel('Jumlah pupuk').fill('200');
  await dialog.getByRole('button', { name: 'Catat pemupukan' }).click();
  await expect(dialog).toContainText('Kompos · 200 gram');
});

test('opsi bisa dipanen: tanaman hias tanpa tab Panen, tanaman panen dengan estimasi', async ({ page }) => {
  await openTab(page, 'Tanaman');
  await plantCard(page, 'Monstera').getByRole('button', { name: /Detail/ }).click();
  await expect(detailOf(page, 'Monstera').getByRole('tab', { name: 'Panen' })).toHaveCount(0);
  await detailOf(page, 'Monstera').getByRole('button', { name: 'Tutup' }).click();

  await page.getByRole('button', { name: '+ Tambah Tanaman' }).click();
  await page.getByLabel('Nama tanaman').fill('Tomat Cherry');
  await expect(page.getByLabel('Umur panen (hari)')).toHaveCount(0);
  await page.getByLabel('Tanaman ini bisa dipanen').check();
  await page.getByLabel('Tanggal tanam').fill('2026-01-01');
  await page.getByLabel('Umur panen (hari)').fill('30');
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(plantCard(page, 'Tomat Cherry')).toContainText('Siap panen');
});

test('catat panen terakhir menandai tanaman selesai', async ({ page }) => {
  await openTab(page, 'Tanaman');
  await plantCard(page, 'Bunga Matahari').getByRole('button', { name: /Detail/ }).click();
  const dialog = detailOf(page, 'Bunga Matahari');
  await dialog.getByRole('tab', { name: 'Panen' }).click();
  await dialog.getByLabel('Jumlah hasil panen').fill('3');
  await dialog.getByLabel(/Panen terakhir/).check();
  await dialog.getByRole('button', { name: 'Catat panen' }).click();
  await dialog.getByRole('button', { name: 'Tutup' }).click();
  await expect(plantCard(page, 'Bunga Matahari')).toContainText('Selesai');
});

test('tambah jadwal perawatan lain (penyemprotan hama)', async ({ page }) => {
  await openTab(page, 'Tanaman');
  await plantCard(page, 'Monstera').getByRole('button', { name: /Detail/ }).click();
  const dialog = detailOf(page, 'Monstera');
  await dialog.getByRole('tab', { name: 'Jadwal lain' }).click();
  await dialog.getByLabel('Jenis perawatan').selectOption('Penyemprotan hama');
  await dialog.getByRole('button', { name: 'Tambah jadwal' }).click();
  await expect(dialog.getByRole('button', { name: 'Hapus jadwal Penyemprotan hama' })).toBeVisible();
  await dialog.getByRole('button', { name: 'Tutup' }).click();
  await expect(plantCard(page, 'Monstera')).toContainText('Penyemprotan hama');
});

test('laporan menampilkan riwayat dan bisa diekspor ke PDF', async ({ page }) => {
  await openTab(page, 'Laporan');
  await page.getByRole('button', { name: 'Riwayat pertumbuhan' }).click();
  await expect(page.getByRole('table')).toContainText('Mulai berbunga');
  await page.getByRole('button', { name: 'Laporan panen' }).click();
  await expect(page.getByRole('table')).toContainText('Bunga Matahari');

  const [pdf] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Ekspor PDF', exact: true }).click(),
  ]);
  expect(pdf.suggestedFilename()).toMatch(/^plantcare-panen-\d{4}-\d{2}-\d{2}\.pdf$/);

  const [full] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Ekspor PDF lengkap' }).click(),
  ]);
  expect(full.suggestedFilename()).toMatch(/^plantcare-laporan-lengkap-\d{4}-\d{2}-\d{2}\.pdf$/);
});

test('ekspor dan impor cadangan JSON', async ({ page }) => {
  await openTab(page, 'Laporan');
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
  await openTab(page, 'Tanaman');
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
