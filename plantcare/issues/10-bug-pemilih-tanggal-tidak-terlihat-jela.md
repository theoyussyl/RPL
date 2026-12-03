# [Bug] Pemilih tanggal tidak terlihat jelas di mode gelap

**Masalah**
Ikon kalender pada input tanggal berwarna gelap di atas kartu gelap sehingga hampir tidak terlihat.

**Langkah reproduksi**
1. Aktifkan mode gelap di sistem.
2. Buka form tambah tanaman.

**Perbaikan**
Menambahkan `color-scheme: light dark` pada CSS.

**File terkait:** index.css

**Cara verifikasi:** ulangi langkah di atas setelah perbaikan; masalah tidak boleh terjadi lagi.
