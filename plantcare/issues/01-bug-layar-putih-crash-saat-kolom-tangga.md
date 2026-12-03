# [Bug] Layar putih (crash) saat kolom tanggal dikosongkan

**Masalah**
Jika kolom “Terakhir disiram/dipupuk” dikosongkan lalu disimpan, perhitungan jadwal melempar error dan seluruh halaman menjadi putih.

**Langkah reproduksi**
1. Klik Tambah Tanaman atau Ubah.
2. Hapus isi kolom tanggal.
3. Klik Simpan.

**Perbaikan**
Tanggal wajib valid (`isValidISO`), `getStatus` dibungkus try/catch, `formatID` aman untuk data apa pun.

**File terkait:** PlantForm.jsx, dateUtils.js

**Cara verifikasi:** ulangi langkah di atas setelah perbaikan; masalah tidak boleh terjadi lagi.
