# Peningkatan Kualitas Teknis dan Fitur (Ronde 3)

Dokumen ini memetakan tiap kekurangan yang ditemukan di review ke solusinya, cara memverifikasinya, dan langkah yang perlu dilakukan di luar kode.

> **Status pengujian:** semua perubahan ini ditulis tanpa bisa menjalankan `npm install` (lingkungan penulisan tidak punya akses internet). Import dan sintaks sudah diperiksa, tetapi tes, lint, dan build **belum pernah dijalankan**. Jalankan perintah di bagian 1 dan perbaiki bila ada yang merah sebelum dikumpulkan.

## 1. Kualitas teknis

| Kekurangan | Solusi di proyek | Cara memverifikasi |
|---|---|---|
| Komponen React belum diuji | Tes komponen dengan React Testing Library: `src/components/*.test.jsx` dan tes integrasi `src/App.test.jsx` | `npm test` |
| Belum ada tes end-to-end | Playwright: `e2e/plantcare.spec.js` (tambah, riwayat + batalkan, hapus, cari, ekspor/impor, tema, offline) | `npx playwright install chromium` lalu `npm run test:e2e` |
| Belum ada coverage dan linter | Coverage v8 (`npm run test:coverage`, ambang 60% di `vite.config.js`) dan ESLint 9 (`npm run lint`, `eslint.config.js`) | Dua perintah tersebut |
| `package-lock.json` belum di-commit | **Perlu dilakukan manual** (lihat di bawah) | File ada di repo |
| Proteksi branch `v1.0` belum aktif | Skrip `scripts/protect-branch.sh` atau lewat UI GitHub (lihat di bawah) | Merge ke `v1.0` diblokir saat CI merah |

**Urutan menjalankan di laptopmu:**
```bash
npm install            # sekaligus membuat package-lock.json
npm run lint
npm run test:coverage
npm run build
npx playwright install chromium
npm run test:e2e
```
Ambang coverage (60%) belum pernah diukur. Jika kurang, tambahkan tes atau turunkan ambang di `vite.config.js` dengan jujur. Berkas `cloud.js` dan `image.js` sengaja dikeluarkan dari hitungan karena butuh browser/server sungguhan.

**Meng-commit lockfile:**
```bash
git add package-lock.json && git commit -m "chore: tambah package-lock.json" && git push
```
Setelah itu workflow otomatis memakai `npm ci` (instalasi yang bisa direproduksi).

**Proteksi branch `v1.0`:** jalankan `bash scripts/protect-branch.sh` (butuh GitHub CLI dan hak admin repo), atau di GitHub: Settings → Branches → Add rule → `v1.0` → centang *Require a pull request before merging* dan *Require status checks to pass* → pilih "Lint, unit test & build" dan "E2E (Playwright)". Check ini baru bisa dipilih setelah workflow pernah berjalan sekali. Repo privat di paket gratis mungkin tidak mendukung fitur ini.

**Alur CI/CD sekarang:** `quality` (lint + tes + coverage + build) dan `e2e` berjalan paralel, `deploy` hanya jalan bila keduanya hijau.

## 2. Fitur dan pengalaman pengguna

| Kekurangan | Solusi | Status |
|---|---|---|
| Data hanya di satu browser, tanpa login | Adaptor Supabase opsional (`services/cloud.js`, `hooks/useCloudSync.js`, `components/AccountPanel.jsx`, `docs/supabase.sql`) | Kode siap, **belum diuji terhadap Supabase sungguhan** dan baru aktif setelah kamu mengisi variabel lingkungan |
| Tidak ada cadangan data | Ekspor/impor JSON (`utils/backup.js`, `components/DataTools.jsx`) dengan validasi dan konfirmasi | Selesai + tes |
| Tidak ada riwayat, catatan, foto | Riwayat otomatis saat "Sudah disiram/dipupuk" (30 entri terakhir), kolom catatan, foto dikecilkan ke 320 px | Selesai (resize foto diuji manual/E2E, bukan unit test) |
| Tidak ada kategori/lokasi | Kolom lokasi (7 pilihan) + filter lokasi | Selesai + tes |
| Belum bisa dipasang seperti aplikasi | PWA: `manifest.webmanifest`, ikon, service worker dengan cache offline, tombol "Pasang aplikasi" | Selesai; uji manual di HP |
| Notifikasi hanya saat tab terbuka | **Belum teratasi** | Lihat di bawah |

**Mengaktifkan login + cloud (opsional):**
1. Buat project di supabase.com, jalankan `docs/supabase.sql` di SQL Editor.
2. Salin URL dan anon key (Settings → API) ke `.env.local` (lihat `.env.example`) untuk uji lokal.
3. Untuk live, isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` di Vercel → Settings → Environment Variables, lalu deploy ulang.
4. Panel "Masuk untuk sinkron" muncul di bagian bawah halaman. Jika data cloud sudah ada, data cloud yang dipakai; jika kosong, data lokal diunggah. Konflik antar perangkat diselesaikan dengan "terakhir menulis menang".
5. Anon key memang bersifat publik; keamanan data dijaga oleh Row Level Security di `supabase.sql`. Jangan pernah memakai *service role key* di kode frontend.

**Notifikasi saat tab tertutup:** browser hanya mengizinkan ini lewat Web Push, yang membutuhkan server pengirim (misal Supabase Edge Function terjadwal + kunci VAPID + penyimpanan langganan push per pengguna). Itu di luar cakupan perubahan ini. Rencana pengembangan: setelah login cloud berjalan, tambahkan tabel langganan push dan fungsi terjadwal harian. Untuk laporan, tulis ini sebagai batasan sistem yang diketahui.

**Menguji PWA di HP:** buka link Vercel di Chrome Android, pilih "Pasang aplikasi" (atau menu ⋮ → Instal aplikasi), buka sekali lagi saat online agar semua berkas tersimpan, lalu aktifkan mode pesawat dan buka aplikasinya. Di iPhone: Safari → Bagikan → Tambahkan ke Layar Utama.

## 3. Batasan yang masih ada
- Foto disimpan di localStorage (batas sekitar 5 MB per browser); dengan foto 320 px, puluhan tanaman masih aman.
- Tes E2E offline bergantung pada waktu aktivasi service worker; bila sesekali gagal di CI, naikkan `retries` atau tambahkan tunggu.
- Cadangan JSON menggantikan seluruh data (bukan menggabungkan), dengan konfirmasi sebelumnya.
