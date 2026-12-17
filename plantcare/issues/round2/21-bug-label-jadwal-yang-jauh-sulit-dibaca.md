# [Bug] Label jadwal yang jauh sulit dibaca (mis. “400 hari lagi”)

**Masalah**
Jadwal dalam bulan atau tahun ditampilkan dalam jumlah hari yang besar.

**Langkah reproduksi**
1. Tambah tanaman dengan pupuk setiap 1 tahun, lihat label status.

**Perbaikan/Implementasi**
Label menjadi “N bulan lagi” untuk 60 hari atau lebih dan “N tahun lagi” untuk 365 hari atau lebih.

**File terkait:** dateUtils.js
