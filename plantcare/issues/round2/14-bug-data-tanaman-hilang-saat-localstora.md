# [Bug] Data tanaman hilang saat localStorage tidak bisa dipakai

**Masalah**
Operasi tambah/ubah/hapus membaca daftar dari localStorage, bukan dari state. Jika penyimpanan gagal (mode privat tertentu atau penuh), daftar kembali ke data contoh dan tanaman yang ditambahkan sebelumnya hilang.

**Langkah reproduksi**
1. Blokir localStorage (DevTools → blokir storage, atau mode privat tertentu).
2. Tambah dua tanaman berturut-turut.
3. Hanya tanaman terakhir yang tampil bersama data contoh.

**Perbaikan/Implementasi**
Operasi daftar dijadikan fungsi murni (`utils/plants.js`) yang dipakai lewat setState fungsional. State React menjadi sumber data; `storage.js` hanya memuat dan menyimpan.

**File terkait:** usePlants.js, utils/plants.js, storage.js
