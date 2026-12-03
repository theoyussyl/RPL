# [Bug] Layar putih tanpa jalan keluar bila terjadi error tak terduga

**Masalah**
Error yang tidak tertangani di komponen membuat seluruh halaman kosong dan pengguna tidak tahu harus apa.

**Langkah reproduksi**
1. Sisipkan error sengaja di komponen (misal `throw new Error()` di render).
2. Halaman menjadi putih.

**Perbaikan/Implementasi**
Menambah `ErrorBoundary` dengan tombol Muat ulang dan Hapus data tersimpan lalu muat ulang.

**File terkait:** ErrorBoundary.jsx, main.jsx
