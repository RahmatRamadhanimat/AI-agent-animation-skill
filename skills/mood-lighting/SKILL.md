---
name: mood-lighting
description: Buat transisi pencahayaan Three.js dari suasana adegan. Atur warna dan intensitas lampu utama, tepi, pengisi dan eksposur untuk mendukung reaksi tokoh sambil mempertahankan detail wajah.
---
# Cahaya mengikuti cerita

Pilih satu sumber cahaya yang masuk akal di lokasi, lalu tentukan momen ketika warnanya perlu berubah. Pertahankan arah lampu selama percakapan. Gunakan [contoh Kedai Sore](../../docs/v26.md) sebagai acuan.

1. Buat dua DirectionalLight untuk lampu utama dan tepi serta HemisphereLight untuk pengisi. Tentukan arah dan bayangan berdasarkan set. Pakai tone mapping yang mendukung eksposur, misalnya ACESFilmicToneMapping.
2. Buat `lighting(THREE, track)` dari [cahaya.mjs](scripts/cahaya.mjs). Mulai pada frame 0 dan urutkan pasangan `at` dan `mood`. Pilih `sore` untuk kehangatan alami, `akrab` untuk percakapan, `tegang` untuk perubahan dingin, atau `malam` untuk kontras gelap. Ulangi suasana pada dua frame berbeda untuk menahan keadaan di antaranya.
3. Sebelum menggambar tiap frame, panggil `relight(lightAt(frame), {key, rim, fill, renderer})`. Sampel memakai interpolasi halus di ruang warna linear. Jangan menambah intensitas sedikit demi sedikit. Periksa hasil saat melompat waktu.
4. Lihat mata di bawah rambut, pantulan kacamata, detail kain dan tulisan pada properti saat warna paling ekstrem. Bila wajah terlalu gelap, coba lampu pantul lembut dari arah kamera. Periksa juga transisi kembali ke suasana semula.

Pencahayaan mengikuti arahan waktu dari penulis atau sutradara. Untuk efek portal dan kilatan benturan baca [advanced-vfx](../advanced-vfx/SKILL.md). Gunakan [cinematic-director](../cinematic-director/SKILL.md) untuk menentukan potongan reaksi.
