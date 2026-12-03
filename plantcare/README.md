# 🪴 PlantCare

Aplikasi web perawatan tanaman (tugas Rekayasa Perangkat Lunak).

## Fitur
- Lihat, tambah, ubah, dan hapus tanaman (CRUD)
- Interval siram dan pupuk dalam hari, bulan, atau tahun
- Tanggal perawatan berikutnya dihitung otomatis
- Pengingat: banner di halaman + notifikasi browser
- Pencarian, filter "perlu dirawat", ringkasan, dan Batalkan (undo)
- Tombol "Sudah disiram" dan "Sudah dipupuk"
- 3 tema kebun (Hutan Hijau, Taman Bunga, Gurun Kaktus)

## Teknologi
React 18, Vite, Tailwind CSS, date-fns, localStorage, Web Notifications API

## Menjalankan
```bash
npm install
npm run dev
```

## Deploy ke Vercel
1. Upload proyek ke GitHub (tanpa `node_modules`).
2. Di vercel.com pilih **Add New → Project**, impor repo.
3. Build Command `npm run build`, Output Directory `dist`, lalu **Deploy**.

## Struktur
Penjelasan lengkap dan alasannya: [docs/ARSITEKTUR.md](docs/ARSITEKTUR.md)
```
src/
  App.jsx          merangkai halaman
  constants.js     konstanta bersama
  components/      tampilan (Header, PlantCard, PlantForm, ReminderList, ConfirmDialog)
  hooks/           logika state (usePlants, useReminders, useTheme)
  utils/           aturan bisnis, fungsi murni (dateUtils, validate, reminders)
  services/        akses browser (storage = ganti ke Supabase/Firebase di sini, notify)
  data/seed.js     data contoh bawaan
```

## Testing & CI/CD
`npm test` menjalankan unit test (Vitest). Workflow GitHub Actions: tes hijau → build → deploy ke Vercel. Lihat [docs/PANDUAN-P11.md](docs/PANDUAN-P11.md).

## Project Review
Temuan bug, perbaikan, dan fitur kecil ronde 2: [docs/PROJECT-REVIEW.md](docs/PROJECT-REVIEW.md).

## Issues
13 issue sudah ditemukan dan diperbaiki. Lihat [ISSUES.md](ISSUES.md) dan folder `issues/`.

## Batasan & pengembangan
Notifikasi hanya berjalan saat aplikasi/tab terbuka (belum ada push dari server).
Data tersimpan di browser (localStorage), jadi tidak dibagikan antar perangkat.
Pengembangan: login pengguna dan database cloud (Supabase/Firebase).
