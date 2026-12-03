# [Accessibility] Dialog tidak bisa ditutup dengan Esc dan tombol ikon tanpa label

**Masalah**
Dialog tidak punya role/aria, tidak menutup dengan Esc, dan tombol emoji tidak punya label bagi pembaca layar.

**Langkah reproduksi**
1. Buka form tambah tanaman.
2. Tekan Esc: dialog tetap terbuka.

**Perbaikan**
Menambah `role="dialog"`, `aria-modal`, `aria-label`, `aria-pressed`, penutupan dengan Esc, autofocus nama, dan gaya `focus-visible`.

**File terkait:** PlantForm.jsx, ConfirmDialog.jsx, index.css

**Cara verifikasi:** ulangi langkah di atas setelah perbaikan; masalah tidak boleh terjadi lagi.
