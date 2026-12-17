# Fitur Manajemen Tanaman: Pemetaan Kebutuhan ke Aplikasi

> **Status pengujian:** kode dan tes ditulis tanpa bisa menjalankan `npm install` (lingkungan penulisan tidak punya internet). Sintaks `.js`, impor antar berkas, dan keseimbangan tag JSX sudah diperiksa, tetapi tes, lint, build, dan E2E **belum pernah dijalankan**. Jalankan `npm install` (ada paket baru: `jspdf`, `jspdf-autotable`) lalu `npm run lint && npm test && npm run build && npm run test:e2e`.

Aplikasi sekarang punya tiga menu: **Dashboard**, **Tanaman**, dan **Laporan**. Detail satu tanaman (pertumbuhan, pupuk, panen, jadwal lain) dibuka dari tombol **📋 Detail** pada kartu.

## 1. Dashboard
| Kebutuhan | Status | Lokasi |
|---|---|---|
| Total tanaman | Baru (sebelumnya hanya jumlah di daftar) | Kartu "Total tanaman" + jumlah batang/individu |
| Tanaman yang sedang ditanam | **Baru** | Kartu "Sedang ditanam" (status aktif, bukan selesai) |
| Jadwal perawatan hari ini | Sudah ada, diperluas (siram, pupuk, pemangkasan, perawatan lain) | Daftar "Jadwal perawatan hari ini" |
| Tanaman siap panen | **Baru** | Kartu + daftar "Tanaman siap panen", tombol Catat panen |
| Aktivitas terbaru | **Baru** | Daftar 8 kejadian terakhir (perawatan, pertumbuhan, panen) |

## 2. Manajemen tanaman
| Kebutuhan | Status | Keterangan |
|---|---|---|
| Jenis tanaman | **Baru** | Kolom "Jenis tanaman" dengan saran (Cabai, Tomat, ...) dan jenis yang pernah dipakai; bisa dicari |
| Nama tanaman | Sudah ada | |
| Tanggal tanam | **Baru** | Tidak boleh di masa depan |
| Jumlah tanaman | **Baru** | Bilangan bulat 1–99.999 |
| Lokasi penanaman | Sudah ada | 7 pilihan + filter |
| Estimasi panen | **Baru** | "Umur panen (hari)" + tanggal tanam menghitung tanggal estimasi, ditampilkan di form dan kartu |
| (tambahan) Status | **Baru** | Sedang ditanam / Selesai. Tanaman selesai tidak membuat pengingat |

## 3. Jadwal perawatan
| Kebutuhan | Status | Keterangan |
|---|---|---|
| Penyiraman manual | Sudah ada | Interval hari/bulan/tahun + tombol "Sudah disiram" |
| Pemupukan | Sudah ada | Interval + tombol "Sudah dipupuk" |
| Pemangkasan | **Baru** | Detail → Jadwal lain → "Pemangkasan" |
| Perawatan lainnya | **Baru** | Penyemprotan hama, penggemburan tanah, ganti media/pot, atau nama bebas (maks. 10 jadwal per tanaman) |
| Pengingat otomatis | Sudah ada, diperluas | Banner + notifikasi browser kini juga mencakup perawatan lain dan siap panen |

### Opsi "Tanaman ini bisa dipanen"
Tidak semua tanaman dipanen (Monstera, kaktus, bonsai tidak). Di form ada kotak centang **"Tanaman ini bisa dipanen"**:
- **Tidak dicentang (bawaan):** kolom umur panen, estimasi, penanda "Siap panen", tab **Panen**, dan pengingat panen disembunyikan untuk tanaman itu.
- **Dicentang:** muncul kolom "Umur panen (hari)" dan estimasi tanggal panen dihitung dari tanggal tanam.
- Dashboard (kartu dan daftar siap panen) dan menu Laporan (laporan panen, kolom estimasi, bagian panen di PDF lengkap) hanya tampil bila ada minimal satu tanaman yang dipanen atau punya catatan panen.
- Data lama otomatis dianggap bisa dipanen bila sudah punya umur panen atau catatan panen. Mematikan opsi tidak menghapus catatan panen yang sudah ada.

## 4. Monitoring pertumbuhan (Detail → Pertumbuhan)
Input tinggi (cm), jumlah daun, catatan kondisi, dan foto perkembangan (dikecilkan ke 240 px). Grafik garis tinggi dan jumlah daun (SVG buatan sendiri, tanpa pustaka grafik). Riwayat bisa dihapus per catatan. Maksimal 60 catatan per tanaman.

## 5. Manajemen pupuk
| Kebutuhan | Status | Keterangan |
|---|---|---|
| Jenis pupuk | **Baru** | Pupuk bawaan di form tanaman + bisa diganti saat mencatat |
| Jadwal pemupukan | Sudah ada | |
| Jumlah pupuk | **Baru** | Angka + satuan (gram, ml, kg, liter) |
| Riwayat penggunaan pupuk | **Baru** | Detail → Pupuk: daftar dan total per jenis. Tombol "Sudah dipupuk" otomatis mencatat pupuk bawaan |

## 6. Manajemen panen (Detail → Panen)
Tanggal panen, jumlah hasil (kg/gram/buah/ikat), kualitas (Sangat baik/Baik/Cukup/Kurang), catatan, dan opsi "Panen terakhir" yang menandai tanaman selesai.

## 7. Laporan dan riwayat (menu Laporan)
| Kebutuhan | Status |
|---|---|
| Riwayat perawatan | Diperluas: siram, pupuk (jenis + jumlah), pemangkasan/perawatan lain; batas riwayat dinaikkan ke 100 entri |
| Riwayat pertumbuhan | **Baru** (tabel) |
| Laporan panen | **Baru** (tabel + total per satuan) |
| Ekspor PDF | **Baru**: "Ekspor PDF" (laporan yang sedang dilihat) dan "Ekspor PDF lengkap" (daftar tanaman + empat laporan) |

Semua laporan bisa disaring per tanaman.

## Arsitektur dan data
- Aturan bisnis baru ada di `src/utils/` sebagai fungsi murni: `records.js` (jadwal lain, pertumbuhan, pupuk, panen), `harvest.js`, `dashboard.js`, `report.js`, `schema.js` (pemeriksa bentuk data).
- Komponen baru: `Dashboard`, `NavTabs`, `PlantDetail` (+ `GrowthPanel`, `FertilizerPanel`, `HarvestPanel`, `TasksPanel`), `GrowthChart`, `ReportsView`.
- Layanan baru: `services/pdf.js` (jsPDF dimuat lazy, hanya saat tombol PDF ditekan).
- Data lama tetap terbaca: semua kolom baru opsional dan dilengkapi nilai bawaan saat dimuat (`normalizePlant`). File cadangan JSON dan sinkronisasi cloud ikut memakai pemeriksa yang sama.
- Bila penyimpanan browser penuh (mis. terlalu banyak foto), muncul peringatan merah alih-alih data hilang tanpa kabar.

## Batasan
- PDF memakai font standar jsPDF: emoji dan karakter di luar Latin dihapus dari isi PDF; grafik tidak disertakan (hanya tabel).
- Foto disimpan di localStorage (batas ±5 MB per browser): gunakan secukupnya atau ekspor cadangan.
- "Total tanaman" menghitung entri tanaman; jumlah batang/individu ditampilkan sebagai keterangan.
- Notifikasi browser tetap hanya berjalan saat aplikasi terbuka (lihat `docs/PENINGKATAN.md`).
