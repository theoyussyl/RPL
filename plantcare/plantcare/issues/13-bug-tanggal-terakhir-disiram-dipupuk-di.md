# [Bug] Tanggal terakhir disiram/dipupuk di masa depan menghasilkan jadwal salah

**Masalah**
Tanggal di masa depan membuat jadwal berikutnya menjadi jauh dan tanaman tidak pernah diingatkan.

**Langkah reproduksi**
1. Tambah tanaman dengan “Terakhir disiram” tahun depan.

**Perbaikan**
Atribut `max` pada input tanggal dan validasi tanggal tidak boleh melewati hari ini.

**File terkait:** PlantForm.jsx

**Cara verifikasi:** ulangi langkah di atas setelah perbaikan; masalah tidak boleh terjadi lagi.
