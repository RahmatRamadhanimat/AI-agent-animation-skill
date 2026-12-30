---
name: asset-library
description: Pilih dan rakit aset Three.js bergaya blok untuk set Indonesia, pertahankan profil tokoh saat mengganti palet pakaian, dan gunakan ulang properti serta bangunan antarepisode. Gunakan untuk permintaan katalog, galeri atau pengisian ulang set.
---
# Pustaka aset Gang Melati

Mulai dari [katalog visual](../../docs/aset-v27.jpg) dan [contoh set](../../examples/v27/gang.json). Bila pengguna memberikan rig atau set sendiri, pertahankan asetnya. Pustaka ini menyediakan pilihan untuk bagian yang dibutuhkan.

1. Baca inventaris dan `aset.lock.json` episode terakhir bila tersedia. Pakai ID instans yang sama untuk benda yang kembali. Bedakan kursi kiri dan kanan meski model dasarnya sama.
2. Salin JSON ke proyek lokal. Pakai `version: 1` dan daftar `items`. Setiap item butuh `id` unik dan `asset` dari [katalog](scripts/aset.mjs). Tulis posisi dalam meter pada `at: [x,y,z]`, Z ke atas, depan lokal −Y dan `yaw` dalam radian. Untuk properti di permukaan, gunakan `on` dan `slot` sebagai pengganti `at`. Dudukan mengikuti rotasi induk.
3. Pertahankan profil [character-dna](../character-dna/SKILL.md). Tentukan `outfit` hanya bila pakaian berubah di cerita. Untuk kendaraan dan bangunan, `paint` mengubah warna utama. Simpan keputusan di [catatan seri](../series-memory/SKILL.md).
4. Ikuti [panduan](../../docs/v27.md) untuk membangun folder baru dengan `tools/demo_v27.py`. Bandingkan berkas sumber melalui `--lock` dan periksa perubahan pilihan per adegan di `inventaris.json`. Tinjau perubahan sumber sebelum menerima kunci baru. Hindari mengubah folder episode lama.
5. Buka demo dan pilih aset, atau gunakan [contoh integrasi](../../examples/v27/adegan.mjs). Fungsi `build` membuat grup, indeks model dan rig. Gerakkan induk properti. Atur pemeran melalui [pose](../natural-motion/SKILL.md). Sesuaikan kamera dengan set baru karena tur contoh memakai lokasi Gang Melati.
6. Periksa `window.auditTour()` pada tur lengkap. Untuk masalah benturan, bandingkan ID dan frame di `report` lalu ubah penempatan. Periksa juga gambar dari sudut kamera produksi. [Pemeriksa](../collision-guard/SKILL.md) bekerja dengan kotak geometri dan tidak menilai keterbacaan label, bidang tertutup atau kekosongan di balik fasad.

Untuk model baru, tambahkan pembuat ke [model.mjs](scripts/model.mjs) dan ID ke katalog di salinan proyek. Periksa skala terhadap Jalu, titik pijak, warna dan siluet. Tambahkan uji untuk instans kembar, penempatan, dan gerak penggunaannya.
