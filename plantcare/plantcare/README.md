# 🪴 PlantCare

Aplikasi web perawatan tanaman (tugas Rekayasa Perangkat Lunak).

## Fitur
- Lihat, tambah, ubah, dan hapus tanaman (CRUD)
- Interval siram dan pupuk dalam hari, bulan, atau tahun
- Tanggal perawatan berikutnya dihitung otomatis
- Pengingat: banner di halaman + notifikasi browser
- Dashboard (total, sedang ditanam, jadwal hari ini, siap panen, aktivitas terbaru)
- Manajemen tanaman: jenis, jumlah, tanggal tanam, estimasi panen, lokasi, status
- Jadwal siram, pupuk, pemangkasan, dan perawatan lain + pengingat otomatis
- Monitoring pertumbuhan (tinggi, daun, catatan, foto, grafik), manajemen pupuk, dan panen
- Laporan dan riwayat dengan ekspor PDF ([docs/FITUR-BARU.md](docs/FITUR-BARU.md))
- Lokasi, catatan, foto, dan riwayat perawatan per tanaman
- Ekspor/impor cadangan JSON, PWA (bisa dipasang dan offline), login + cloud opsional (Supabase)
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
```bash
npm run lint            # ESLint
npm test                # unit + komponen (Vitest, React Testing Library)
npm run test:coverage   # + laporan coverage
npm run test:e2e        # end-to-end (Playwright)
```
Workflow GitHub Actions: lint + tes + coverage + build dan E2E hijau → deploy ke Vercel. Lihat [docs/PANDUAN-P11.md](docs/PANDUAN-P11.md) dan [docs/PENINGKATAN.md](docs/PENINGKATAN.md).

## Project Review
Temuan bug, perbaikan, dan fitur kecil ronde 2: [docs/PROJECT-REVIEW.md](docs/PROJECT-REVIEW.md).

## Issues
13 issue sudah ditemukan dan diperbaiki. Lihat [ISSUES.md](ISSUES.md) dan folder `issues/`.

## Batasan & pengembangan
Notifikasi hanya berjalan saat aplikasi/tab terbuka (belum ada push dari server).
Data tersimpan di browser (localStorage), jadi tidak dibagikan antar perangkat.
Pengembangan: login pengguna dan database cloud (Supabase/Firebase).
