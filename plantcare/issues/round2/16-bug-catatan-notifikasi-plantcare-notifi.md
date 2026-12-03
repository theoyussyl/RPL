# [Bug] Catatan notifikasi (plantcare-notified) terus membesar

**Masalah**
Setiap pengingat menambah satu entri di localStorage dan tidak pernah dihapus, termasuk milik tanaman yang sudah dihapus.

**Langkah reproduksi**
1. Biarkan aplikasi berjalan beberapa hari dengan notifikasi aktif.
2. Periksa `plantcare-notified` di DevTools: entri lama menumpuk.

**Perbaikan/Implementasi**
Saat mengirim notifikasi, hanya entri bertanggal hari ini yang dipertahankan.

**File terkait:** notify.js
