#!/usr/bin/env bash
# Menutup issue ronde 2 (nomor 14-25, asumsi 13 issue ronde 1 sudah dibuat). Sesuaikan bila beda.
set -e
gh issue close 14 --reason completed --comment "Solved: Operasi daftar dijadikan fungsi murni (`utils/plants.js`) yang dipakai lewat setState fungsional. State React menjadi sumber data; `storage.js` hanya memuat dan menyimpan."
gh issue close 15 --reason completed --comment "Solved: Menambah listener event `storage` pada `usePlants` sehingga tab lain memuat ulang data saat ada perubahan."
gh issue close 16 --reason completed --comment "Solved: Saat mengirim notifikasi, hanya entri bertanggal hari ini yang dipertahankan."
gh issue close 17 --reason completed --comment "Solved: Isi dialog dibungkus elemen `<form onSubmit>`; tombol Simpan bertipe submit, Batal bertipe button."
gh issue close 18 --reason completed --comment "Solved: Judul dialog memuat nama tanaman, misalnya “Hapus Monstera?”."
gh issue close 19 --reason completed --comment "Solved: Menambah `ErrorBoundary` dengan tombol Muat ulang dan Hapus data tersimpan lalu muat ulang."
gh issue close 20 --reason completed --comment "Solved: Konstanta `MAX_NAME` dipakai bersama oleh form dan `validate`, dilengkapi unit test."
gh issue close 21 --reason completed --comment "Solved: Label menjadi “N bulan lagi” untuk 60 hari atau lebih dan “N tahun lagi” untuk 365 hari atau lebih."
gh issue close 22 --reason completed --comment "Solved: Workflow memakai `npm ci` bila `package-lock.json` ada. Rekomendasi: commit file lock tersebut."
gh issue close 23 --reason completed --comment "Solved: Toast dengan tombol Batalkan; `usePlants` menyimpan nilai sebelumnya untuk dipulihkan."
gh issue close 24 --reason completed --comment "Solved: Fungsi murni `filterPlants` (dengan unit test) dan kontrol pencarian di `App.jsx`."
gh issue close 25 --reason completed --comment "Solved: Tiga kartu: jumlah tanaman, perlu disiram, perlu dipupuk (dari `buildAlerts` yang kini membawa field `type`)."
