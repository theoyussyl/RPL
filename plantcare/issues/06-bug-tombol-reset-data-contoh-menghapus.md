# [Bug] Tombol “Reset data contoh” menghapus semua data tanpa konfirmasi

**Masalah**
Satu klik tidak sengaja menghapus semua tanaman milik pengguna.

**Langkah reproduksi**
1. Tambah tanaman.
2. Klik Reset data contoh.

**Perbaikan**
Menambahkan dialog konfirmasi. `ConfirmDialog` dibuat generik (judul, pesan, teks tombol).

**File terkait:** App.jsx, ConfirmDialog.jsx

**Cara verifikasi:** ulangi langkah di atas setelah perbaikan; masalah tidak boleh terjadi lagi.
