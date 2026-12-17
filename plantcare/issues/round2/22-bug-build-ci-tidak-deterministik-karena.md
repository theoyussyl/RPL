# [Bug] Build CI tidak deterministik karena tidak ada lockfile

**Masalah**
Workflow memakai `npm install`, sehingga versi paket bisa berbeda antar build dan tes bisa lolos di satu waktu lalu gagal di waktu lain.

**Langkah reproduksi**
1. Lihat langkah install di `.github/workflows/ci-cd.yml`.

**Perbaikan/Implementasi**
Workflow memakai `npm ci` bila `package-lock.json` ada. Rekomendasi: commit file lock tersebut.

**File terkait:** ci-cd.yml
