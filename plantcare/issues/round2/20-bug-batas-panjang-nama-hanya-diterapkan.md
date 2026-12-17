# [Bug] Batas panjang nama hanya diterapkan di atribut HTML

**Masalah**
Batas 40 karakter hanya ada pada `maxLength`, sedangkan fungsi validasi tidak memeriksanya.

**Langkah reproduksi**
1. Panggil `validate` dengan nama 100 karakter: tidak ada error.

**Perbaikan/Implementasi**
Konstanta `MAX_NAME` dipakai bersama oleh form dan `validate`, dilengkapi unit test.

**File terkait:** constants.js, validate.js, PlantForm.jsx
