# [Bug] Tombol Enter di form tambah/ubah tidak menyimpan

**Masalah**
Form hanya bisa disimpan dengan klik tombol. Menekan Enter di kolom isian tidak melakukan apa-apa.

**Langkah reproduksi**
1. Buka Tambah Tanaman, isi nama.
2. Tekan Enter.

**Perbaikan/Implementasi**
Isi dialog dibungkus elemen `<form onSubmit>`; tombol Simpan bertipe submit, Batal bertipe button.

**File terkait:** PlantForm.jsx
