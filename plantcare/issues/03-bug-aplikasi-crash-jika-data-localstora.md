# [Bug] Aplikasi crash jika data localStorage rusak atau formatnya lama

**Masalah**
Data hasil edit manual atau versi lama aplikasi tidak dicek sehingga `plants.map` bisa error.

**Langkah reproduksi**
1. DevTools → Application → Local Storage.
2. Ubah `plantcare-plants` menjadi `{"a":1}`.
3. Muat ulang halaman.

**Perbaikan**
`storage.js` memeriksa bentuk data (array, tipe, unit, interval, tanggal) dan kembali ke data contoh bila tidak valid.

**File terkait:** storage.js

**Cara verifikasi:** ulangi langkah di atas setelah perbaikan; masalah tidak boleh terjadi lagi.
