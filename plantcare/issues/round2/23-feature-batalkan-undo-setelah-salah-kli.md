# [Feature] Batalkan (undo) setelah salah klik Sudah disiram/dipupuk

**Kebutuhan**
Salah klik langsung menggeser jadwal berikutnya tanpa cara mengembalikannya selain mengubah tanggal manual.

**Cara memakai**
1. Klik Sudah disiram.
2. Klik Batalkan pada pesan di bawah layar (muncul 6 detik).

**Perbaikan/Implementasi**
Toast dengan tombol Batalkan; `usePlants` menyimpan nilai sebelumnya untuk dipulihkan.

**File terkait:** Toast.jsx, usePlants.js, App.jsx
