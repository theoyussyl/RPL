# [Bug] Interval desimal, nol, atau sangat besar diterima form

**Masalah**
Interval seperti 1.5 atau 99999999999 lolos validasi sehingga tanggal berikutnya tidak valid.

**Langkah reproduksi**
1. Tambah tanaman.
2. Isi “Siram setiap” dengan 99999999999 atau 1.5.
3. Simpan.

**Perbaikan**
Hanya bilangan bulat 1–999. Ditambah atribut `step`/`max` dan pesan error di bawah kolom.

**File terkait:** PlantForm.jsx, dateUtils.js

**Cara verifikasi:** ulangi langkah di atas setelah perbaikan; masalah tidak boleh terjadi lagi.
