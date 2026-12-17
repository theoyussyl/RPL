# [Bug] Pengguna tanpa dukungan notifikasi tidak mendapat penjelasan

**Masalah**
Di browser yang tidak mendukung Notification API (misal iOS Safari non-PWA) tidak ada tombol maupun pesan apa pun.

**Langkah reproduksi**
1. Buka aplikasi di Safari iPhone.
2. Lihat panel Pengingat: tidak ada informasi status.

**Perbaikan**
Menampilkan pesan bahwa notifikasi tidak didukung dan pengingat tetap tampil di banner.

**File terkait:** ReminderList.jsx

**Cara verifikasi:** ulangi langkah di atas setelah perbaikan; masalah tidak boleh terjadi lagi.
