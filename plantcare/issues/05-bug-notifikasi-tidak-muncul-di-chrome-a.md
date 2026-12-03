# [Bug] Notifikasi tidak muncul di Chrome Android

**Masalah**
`new Notification()` tidak didukung di Chrome Android (error diam-diam), sehingga notifikasi tidak muncul di HP.

**Langkah reproduksi**
1. Buka link Vercel di Chrome Android.
2. Aktifkan notifikasi.
3. Buat tanaman yang jatuh tempo hari ini.

**Perbaikan**
Memakai Service Worker (`registration.showNotification`) bila tersedia, dengan fallback ke `new Notification()`.

**File terkait:** notify.js, public/sw.js, main.jsx

**Cara verifikasi:** ulangi langkah di atas setelah perbaikan; masalah tidak boleh terjadi lagi.
