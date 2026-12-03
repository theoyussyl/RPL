# Daftar Issues PlantCare

| # | Judul | Label | Status | File |
|---|---|---|---|---|
| 1 | [Bug] Layar putih (crash) saat kolom tanggal dikosongkan | bug | Solved | PlantForm.jsx, dateUtils.js |
| 2 | [Bug] Interval desimal, nol, atau sangat besar diterima form | bug | Solved | PlantForm.jsx, dateUtils.js |
| 3 | [Bug] Aplikasi crash jika data localStorage rusak atau formatnya lama | bug | Solved | storage.js |
| 4 | [Bug] Tampilan berkedip tanpa tema saat halaman pertama dibuka | bug | Solved | index.html, index.css |
| 5 | [Bug] Notifikasi tidak muncul di Chrome Android | bug | Solved | notify.js, public/sw.js, main.jsx |
| 6 | [Bug] Tombol “Reset data contoh” menghapus semua data tanpa konfirmasi | bug | Solved | App.jsx, ConfirmDialog.jsx |
| 7 | [Bug] Nama tanaman yang panjang merusak tampilan kartu | bug | Solved | PlantForm.jsx, PlantCard.jsx |
| 8 | [Bug] Nama tanaman duplikat bisa disimpan | bug | Solved | PlantForm.jsx, App.jsx |
| 9 | [Accessibility] Dialog tidak bisa ditutup dengan Esc dan tombol ikon tanpa label | bug | Solved | PlantForm.jsx, ConfirmDialog.jsx, index.css |
| 10 | [Bug] Pemilih tanggal tidak terlihat jelas di mode gelap | bug | Solved | index.css |
| 11 | [Enhancement] Daftar tanaman tidak diurutkan berdasarkan urgensi | enhancement | Solved | App.jsx, PlantCard.jsx |
| 12 | [Bug] Pengguna tanpa dukungan notifikasi tidak mendapat penjelasan | bug | Solved | ReminderList.jsx |
| 13 | [Bug] Tanggal terakhir disiram/dipupuk di masa depan menghasilkan jadwal salah | bug | Solved | PlantForm.jsx |

Detail tiap issue ada di folder `issues/`.

## Ronde 2: Project Review

| # | Judul | Label | Status | File |
|---|---|---|---|---|
| 14 | [Bug] Data tanaman hilang saat localStorage tidak bisa dipakai | bug | Solved | usePlants.js, utils/plants.js, storage.js |
| 15 | [Bug] Perubahan di satu tab menimpa data di tab lain | bug | Solved | usePlants.js |
| 16 | [Bug] Catatan notifikasi (plantcare-notified) terus membesar | bug | Solved | notify.js |
| 17 | [Bug] Tombol Enter di form tambah/ubah tidak menyimpan | bug | Solved | PlantForm.jsx |
| 18 | [Bug] Dialog hapus tidak menyebut nama tanaman | bug | Solved | App.jsx |
| 19 | [Bug] Layar putih tanpa jalan keluar bila terjadi error tak terduga | bug | Solved | ErrorBoundary.jsx, main.jsx |
| 20 | [Bug] Batas panjang nama hanya diterapkan di atribut HTML | bug | Solved | constants.js, validate.js, PlantForm.jsx |
| 21 | [Bug] Label jadwal yang jauh sulit dibaca (mis. “400 hari lagi”) | bug | Solved | dateUtils.js |
| 22 | [Bug] Build CI tidak deterministik karena tidak ada lockfile | bug | Solved | ci-cd.yml |
| 23 | [Feature] Batalkan (undo) setelah salah klik Sudah disiram/dipupuk | enhancement | Solved | Toast.jsx, usePlants.js, App.jsx |
| 24 | [Feature] Pencarian tanaman dan filter “Perlu dirawat saja” | enhancement | Solved | filter.js, App.jsx |
| 25 | [Feature] Ringkasan jumlah tanaman dan perawatan hari ini | enhancement | Solved | App.jsx, reminders.js |

Detail di `issues/round2/`. Laporan lengkap: [docs/PROJECT-REVIEW.md](docs/PROJECT-REVIEW.md).
