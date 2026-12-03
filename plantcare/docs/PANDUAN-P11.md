# Panduan Tugas P11: Branch, Unit Test, CI/CD, dan Screenshot

## 1. Siapkan branch
```bash
git checkout -b v1.0            # versi rilis/stabil
git push -u origin v1.0
git checkout -b v1.0_dev        # branch kerja (fitur & perbaikan bug)
git push -u origin v1.0_dev
```
Satu commit fokus pada satu bug, dan pesan commit mengaitkan issue:
```bash
git commit -m "Fix #6: konfirmasi sebelum reset data"
```

## 2. Hubungkan Vercel dengan GitHub Actions (sekali saja)
1. `npm i -g vercel`, lalu di folder proyek jalankan `vercel login` dan `vercel link`.
2. Buka `.vercel/project.json` untuk mengambil `orgId` dan `projectId`.
3. Buat token di vercel.com → Account Settings → Tokens.
4. GitHub repo → Settings → Secrets and variables → Actions, tambahkan: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.
5. `vercel.json` sudah mematikan auto-deploy bawaan Vercel, sehingga deploy hanya terjadi lewat workflow setelah tes hijau.

## 3. Menjalankan unit test
```bash
npm install
npm test          # sekali jalan
npm run test:watch
```
Cakupan tes: perhitungan tanggal (`dateUtils`), validasi form (`validate`), penyimpanan (`storage`), dan notifikasi (`notify`).

## 4. Alur otomatis (`.github/workflows/ci-cd.yml`)
Push ke `v1.0_dev` atau `v1.0` → job **test** (unit test + build) → jika hijau, job **deploy** → Live.

## 5. Skenario GAGAL (efek tes merah)
1. Di `src/utils/dateUtils.test.js`, ubah `'2026-06-18'` menjadi `'2026-06-19'`.
2. `git commit -am "demo: tes gagal"` lalu `git push`.
3. Tab **Actions**: job test merah ❌, job deploy berstatus *skipped*, link live tetap versi lama.
4. Kembalikan nilainya, push lagi: semua hijau ✅ dan deploy berjalan.

**Efeknya:** kode yang merusak fitur tertahan di pipeline dan tidak sampai ke pengguna.
Opsional: GitHub → Settings → Branches → aktifkan *Require status checks* agar merge ke `v1.0` diblokir saat tes merah.

## 6. Daftar screenshot
1. Daftar branch `v1.0` dan `v1.0_dev`.
2. Daftar Issues (13 issue, status Closed).
3. Output `npm test` di terminal (semua passed).
4. Actions: semua langkah hijau, deploy sukses.
5. Halaman live PlantCare (dengan URL terlihat).
6. Actions: tes merah dan deploy *skipped* (skenario gagal).
7. Link live tetap versi lama saat tes merah.
8. Actions hijau kembali setelah diperbaiki.
