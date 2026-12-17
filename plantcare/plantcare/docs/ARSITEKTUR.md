# Arsitektur Kode PlantCare

## 1. Struktur folder

```
plantcare/
├── index.html              titik masuk HTML (+ skrip tema agar tidak berkedip)
├── vercel.json             konfigurasi deploy
├── .github/workflows/      CI/CD: unit test → build → deploy
├── docs/                   dokumentasi (arsitektur, panduan P11)
├── issues/  scripts/       catatan issue GitHub dan skrip pembuatnya
├── public/sw.js            service worker untuk notifikasi di HP
└── src/
    ├── main.jsx            titik masuk React
    ├── App.jsx             merangkai halaman (tanpa logika bisnis)
    ├── index.css           gaya global + tema kebun
    ├── constants.js        konstanta bersama (tema, satuan, ikon, batas interval)
    ├── components/         TAMPILAN: Header, PlantCard, PlantForm, ReminderList, ConfirmDialog, Toast, ErrorBoundary, DataTools, AccountPanel, Dashboard, NavTabs, PlantDetail (+ panel), GrowthChart, ReportsView
    ├── hooks/              LOGIKA STATE: usePlants, useReminders, useTheme, useCloudSync, useInstallPrompt
    ├── utils/              ATURAN BISNIS (fungsi murni): dateUtils, validate, reminders, plants, filter, backup, sync, image, schema, records, harvest, dashboard, report
    ├── services/           AKSES BROWSER/SERVER: storage (localStorage), notify (Notification API), cloud (Supabase, opsional), pdf (jsPDF, lazy)
    └── data/seed.js        data contoh bawaan
```
Berkas tes (`*.test.js`) diletakkan di samping berkas yang diuji.

## 2. Aturan arah ketergantungan

```
 components  ──►  hooks  ──►  services ──►  utils
     │                           │            ▲
     └───────────────────────────┴────────────┘
```
- **components** hanya menampilkan UI dan memanggil fungsi dari props atau hooks.
- **hooks** menyimpan state React dan memanggil services dan utils.
- **hooks** memegang state; state React adalah sumber data, storage hanya tempat menyimpan.
- **services** menyentuh API browser (localStorage, Notification).
- **utils** berisi fungsi murni: tidak memakai React, tidak menyentuh browser.
- Panah tidak boleh terbalik. Contoh: `utils` tidak boleh mengimpor `components`.

## 3. Alasan memilih arsitektur ini

| Keputusan | Alasan |
|---|---|
| **Dipisah per tanggung jawab** (tampilan / state / aturan / akses data) | Setiap folder punya satu tugas, jadi mudah dicari: "bug hitung tanggal" → `utils/dateUtils.js`, "bug tampilan kartu" → `components/PlantCard.jsx`. |
| **`utils` berisi fungsi murni** | Paling mudah diuji otomatis (input → output) tanpa browser. Inilah yang diuji unit test dan dijalankan pipeline CI. |
| **`services/storage.js` jadi satu-satunya pintu data** | Pindah dari localStorage ke Supabase/Firebase cukup mengubah satu file. Komponen dan hooks tidak tersentuh. |
| **Logika dipindah dari `App.jsx` ke `hooks`** | Sebelumnya `App.jsx` memuat state, pengingat, dan tampilan sekaligus. Sekarang `App.jsx` hanya merangkai. File pendek lebih mudah dibaca dan dijelaskan. |
| **`constants.js` terpusat** | Daftar tema, satuan, dan batas interval sebelumnya tertulis di beberapa file. Sekarang diubah di satu tempat. |
| **Tes di samping kode** | Berkas dan tesnya mudah ditemukan bersamaan, dan tidak terlupa saat berkas dipindah. |
| **Tidak memakai folder per fitur** | Aplikasi ini kecil dengan satu fitur utama (tanaman). Folder per fitur (`features/plants/...`) akan menambah kerumitan tanpa manfaat. Bila nanti ada fitur besar lain (misal login), struktur ini bisa dikembangkan ke arah itu. |
| **Tidak memakai folder datar** | Dengan semua berkas di satu folder, kode bercampur dan sulit dipetakan ke konsep arsitektur saat dijelaskan di laporan. |

## 4. Contoh alur data: klik "Sudah disiram"

1. `PlantCard` memanggil `onWatered` (dari props).
2. `App` memanggil `markDone(id, 'lastWater')` dari hook `usePlants`.
3. `usePlants` memanggil `store.updatePlant(...)` di `services/storage.js`, yang menulis ke localStorage.
4. State berubah, React menggambar ulang. `getStatus` di `utils/dateUtils.js` menghitung tanggal berikutnya, dan `buildAlerts` di `utils/reminders.js` memperbarui banner pengingat.

## 5. Cara menambah fitur baru (contoh: riwayat perawatan)

- Aturan/hitungan baru → fungsi di `utils/` + tesnya.
- Penyimpanan baru → fungsi di `services/storage.js`.
- State baru → hook di `hooks/`, atau tambahkan ke `usePlants`.
- Tampilan baru → komponen di `components/`, dirangkai di `App.jsx`.

## 6. Kekurangan yang disadari
- Belum ada routing (aplikasi satu halaman), karena belum dibutuhkan.
- `index.html` memuat skrip tema kecil yang daftar temanya duplikat dengan `constants.js` (skrip itu berjalan sebelum React). Ada komentar pengingat di `constants.js`.
- Komponen belum diuji otomatis (baru logika di `utils` dan `services`).
