# [Bug] Nama tanaman yang panjang merusak tampilan kartu

**Masalah**
Nama sangat panjang tanpa spasi meluber keluar kartu dan membuat halaman bergeser ke samping.

**Langkah reproduksi**
1. Tambah tanaman dengan nama 80 huruf tanpa spasi.

**Perbaikan**
Batas 40 karakter (`maxLength`), kelas `break-words min-w-0` pada nama.

**File terkait:** PlantForm.jsx, PlantCard.jsx

**Cara verifikasi:** ulangi langkah di atas setelah perbaikan; masalah tidak boleh terjadi lagi.
