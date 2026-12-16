# [Enhancement] Daftar tanaman tidak diurutkan berdasarkan urgensi

**Masalah**
Tanaman yang sudah terlambat bisa berada di urutan bawah sehingga mudah terlewat.

**Langkah reproduksi**
1. Tambah tanaman baru dengan jadwal jatuh tempo hari ini: tampil paling bawah.

**Perbaikan**
Daftar diurutkan dari jadwal paling mendesak (`urgency`). Warna kartu kini berdasarkan id agar tidak berpindah saat urutan berubah.

**File terkait:** App.jsx, PlantCard.jsx

**Cara verifikasi:** ulangi langkah di atas setelah perbaikan; masalah tidak boleh terjadi lagi.
