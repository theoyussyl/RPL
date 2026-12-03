# [Bug] Nama tanaman duplikat bisa disimpan

**Masalah**
Dua tanaman dengan nama sama (misal “Monstera”) bisa dibuat sehingga sulit dibedakan.

**Langkah reproduksi**
1. Tambah tanaman bernama Monstera (sudah ada di data contoh).

**Perbaikan**
Validasi nama unik tanpa membedakan huruf besar/kecil, dengan pesan error.

**File terkait:** PlantForm.jsx, App.jsx

**Cara verifikasi:** ulangi langkah di atas setelah perbaikan; masalah tidak boleh terjadi lagi.
