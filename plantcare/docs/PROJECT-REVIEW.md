# Project Review PlantCare (Ronde 2)

## 1. Cara review
Kode ditinjau per kategori: **kebenaran fungsi, ketahanan data, pengalaman pengguna, aksesibilitas, keamanan, CI/CD, dan keterawatan kode**. Setiap temuan dibuatkan issue (`issues/round2/`), diperbaiki, lalu dilindungi unit test bila logikanya bisa diuji.

> Catatan metode: temuan berasal dari pembacaan kode dan penalaran perilaku browser, bukan dari pengujian pengguna di situs yang sudah live. Verifikasi langsung dilakukan lewat langkah reproduksi di tiap issue.

## 2. Temuan dan perbaikan

| # | Temuan | Kategori | Dampak | Perbaikan |
|---|---|---|---|---|
| 14 | Operasi data membaca dari storage, bukan state | Ketahanan data | Tinggi: data hilang jika storage gagal | Fungsi murni `utils/plants.js` + setState fungsional |
| 15 | Tab lain menimpa data | Ketahanan data | Sedang | Listener event `storage` |
| 16 | Catatan notifikasi terus membesar | Ketahanan data | Rendah | Hanya simpan entri hari ini |
| 17 | Enter tidak menyimpan form | UX | Sedang | Elemen `<form onSubmit>` |
| 18 | Dialog hapus tanpa nama tanaman | UX | Sedang | Nama tanaman di judul dialog |
| 19 | Layar putih saat error tak terduga | Ketahanan | Tinggi | `ErrorBoundary` |
| 20 | Batas nama hanya di HTML | Kebenaran fungsi | Rendah | `MAX_NAME` di `validate` + tes |
| 21 | Label "400 hari lagi" | UX | Rendah | Label bulan/tahun + tes |
| 22 | CI tanpa lockfile | CI/CD | Sedang | `npm ci` bila ada lock |

## 3. Fitur kecil yang ditambahkan

| # | Fitur | Nilai bagi pengguna |
|---|---|---|
| 23 | Batalkan (undo) setelah "Sudah disiram/dipupuk" | Salah klik bisa dipulihkan |
| 24 | Pencarian nama + filter "Perlu dirawat saja" | Cepat menemukan tanaman saat jumlahnya banyak |
| 25 | Kartu ringkasan (jumlah tanaman, perlu disiram, perlu dipupuk) | Gambaran cepat kondisi kebun |

## 4. Tinjauan lain (tidak ada perubahan)
- **Keamanan:** tidak ada `dangerouslySetInnerHTML`, nama tanaman ditampilkan lewat React (otomatis di-escape). Tidak ada rahasia di repo; kunci deploy ada di GitHub Secrets. Data hanya di browser pengguna.
- **Struktur kode:** sudah berlapis (lihat `docs/ARSITEKTUR.md`). Perbaikan #14 memperkuatnya: state React menjadi sumber data.

## 5. Risiko dan backlog
> Pembaruan: sebagian besar butir di bawah ditangani di [PENINGKATAN.md](PENINGKATAN.md) (tes komponen, E2E, coverage, ESLint, PWA, cadangan, riwayat, lokasi, cloud opsional). Yang masih terbuka: notifikasi saat tab tertutup dan verifikasi cloud pada Supabase sungguhan.

- Notifikasi hanya jalan saat aplikasi atau tab terbuka (belum ada push dari server).
- Komponen React belum punya tes otomatis (baru logika di `utils` dan `services`). Langkah berikut: React Testing Library.
- Belum ada tes end-to-end (misal Playwright).
- Data tidak dibagikan antar perangkat (batasan localStorage); pengembangan: Supabase/Firebase lewat `services/storage.js`.
- Klik di luar dialog tidak menutupnya (disengaja agar isian form tidak hilang).

## 6. Cara membuat issue dan menutupnya
```bash
bash scripts/create-issues-round2.sh      # membuat issue 14-25
# commit perbaikan dengan pesan: "Fixes #14, Fixes #15, ... Fixes #25"
bash scripts/close-issues-round2.sh       # bila belum tertutup otomatis

npm install            # wajib lagi: ada paket baru (jspdf dan jspdf-autotable)
npm run lint
npm test
npm run build
npm run test:e2e
npm run dev
```
Nomor issue mengasumsikan 13 issue ronde 1 sudah dibuat lebih dulu; sesuaikan jika berbeda.
