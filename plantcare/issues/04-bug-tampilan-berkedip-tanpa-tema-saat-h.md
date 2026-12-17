# [Bug] Tampilan berkedip tanpa tema saat halaman pertama dibuka

**Masalah**
Atribut `data-theme` baru dipasang setelah React render, sehingga sesaat muncul tampilan tanpa warna tema.

**Langkah reproduksi**
1. Pilih tema Gurun Kaktus.
2. Muat ulang halaman (throttle jaringan agar terlihat).

**Perbaikan**
Skrip kecil di `index.html` memasang tema sebelum render, dan variabel warna default ditambahkan di CSS.

**File terkait:** index.html, index.css

**Cara verifikasi:** ulangi langkah di atas setelah perbaikan; masalah tidak boleh terjadi lagi.
