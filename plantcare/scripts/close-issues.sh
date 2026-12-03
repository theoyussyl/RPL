#!/usr/bin/env bash
# Menutup issue dengan komentar solusi (jalankan setelah perbaikan di-push dan diverifikasi).
# Asumsi: issue dibuat berurutan dari #1 di repo baru. Sesuaikan nomor bila berbeda.
set -e
gh issue close 1 --reason completed --comment "Solved: Tanggal wajib valid (`isValidISO`), `getStatus` dibungkus try/catch, `formatID` aman untuk data apa pun."
gh issue close 2 --reason completed --comment "Solved: Hanya bilangan bulat 1–999. Ditambah atribut `step`/`max` dan pesan error di bawah kolom."
gh issue close 3 --reason completed --comment "Solved: `storage.js` memeriksa bentuk data (array, tipe, unit, interval, tanggal) dan kembali ke data contoh bila tidak valid."
gh issue close 4 --reason completed --comment "Solved: Skrip kecil di `index.html` memasang tema sebelum render, dan variabel warna default ditambahkan di CSS."
gh issue close 5 --reason completed --comment "Solved: Memakai Service Worker (`registration.showNotification`) bila tersedia, dengan fallback ke `new Notification()`."
gh issue close 6 --reason completed --comment "Solved: Menambahkan dialog konfirmasi. `ConfirmDialog` dibuat generik (judul, pesan, teks tombol)."
gh issue close 7 --reason completed --comment "Solved: Batas 40 karakter (`maxLength`), kelas `break-words min-w-0` pada nama."
gh issue close 8 --reason completed --comment "Solved: Validasi nama unik tanpa membedakan huruf besar/kecil, dengan pesan error."
gh issue close 9 --reason completed --comment "Solved: Menambah `role="dialog"`, `aria-modal`, `aria-label`, `aria-pressed`, penutupan dengan Esc, autofocus nama, dan gaya `focus-visible`."
gh issue close 10 --reason completed --comment "Solved: Menambahkan `color-scheme: light dark` pada CSS."
gh issue close 11 --reason completed --comment "Solved: Daftar diurutkan dari jadwal paling mendesak (`urgency`). Warna kartu kini berdasarkan id agar tidak berpindah saat urutan berubah."
gh issue close 12 --reason completed --comment "Solved: Menampilkan pesan bahwa notifikasi tidak didukung dan pengingat tetap tampil di banner."
gh issue close 13 --reason completed --comment "Solved: Atribut `max` pada input tanggal dan validasi tanggal tidak boleh melewati hari ini."
