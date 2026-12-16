# [Bug] Perubahan di satu tab menimpa data di tab lain

**Masalah**
Dua tab terbuka memegang salinan data masing-masing. Tab yang menyimpan terakhir menimpa perubahan tab lainnya.

**Langkah reproduksi**
1. Buka aplikasi di dua tab.
2. Tambah tanaman di tab A, lalu tambah tanaman lain di tab B.
3. Tanaman dari tab A hilang.

**Perbaikan/Implementasi**
Menambah listener event `storage` pada `usePlants` sehingga tab lain memuat ulang data saat ada perubahan.

**File terkait:** usePlants.js
