---
name: world-interaction
description: Arahkan tokoh 3D melewati pintu dan perabot, buka jendela atau laci, pindah dari tidur ke duduk, naiki tangga, dan kemudikan kendaraan. Gunakan untuk adegan yang memerlukan rute bebas halangan, titik kontak atau kendali langsung.
---
# Interaksi dunia 3D

Gunakan [contoh Telat Lagi!](../../docs/v29.md) untuk adegan penuh. Salin [kendali.mjs](scripts/kendali.mjs) bila hanya memerlukan perhitungan. [ruang.mjs](scripts/ruang.mjs) menyediakan kamar, tangga dan mobil kecil. Satuan set adalah meter dengan Z ke atas. Arah nol modul ini menghadap +X. Adaptor fisika menangani arah asli avatar.

1. Tandai permukaan, ukuran fisik dan ruang gerak. Bedakan geometri tampilan, batas navigasi dan posisi kamera. Bila dinding disembunyikan agar kamera bisa melihat ke dalam, pertahankan batas tabrakannya. Baca [penataan set](../world-builder/SKILL.md) dan [inventaris](../asset-library/SKILL.md) sebelum membuat model serupa.
2. Pada denah datar, gunakan `floorPlan` dengan ruang bebas yang mencakup lebar bahu, ayunan kaki dan barang bawaan. Cari rute dengan sedikit cadangan di tikungan. Periksa setiap segmen aktual dengan `clear`. Bila tujuan tidak terhubung, buka akses atau ubah tata letak sebelum menggerakkan tokoh.
3. Letakkan pivot di engsel atau rel. Lindungi busur daun pintu dengan `swingClear` selama transisi. Untuk pintu tertutup, blokir seluruh celah. Setelah terbuka, blokir sisi yang ditempati daun. Gunakan [contoh jadwal dan pengecekan](../../examples/v29/rute.mjs). Perbarui denah jika posisi perabot berubah.
4. Untuk bangun tidur, ukur tinggi kasur dan atur panggul dengan `rest`. Pakai `climb` bersama `plant` dari [fisika karakter](../character-physics/SKILL.md) saat naik tangga. Gunakan parameter anak tangga yang sama untuk geometri dan gerakan. Pastikan sepatu melampaui tepi pijakan sebelum berpindah.
5. Untuk berkendara, letakkan avatar dan mobil pada posisi serta sudut yang sama. Sesuaikan `seat`, `grip`, `pedal` dengan model. Hitung pose dengan `rider`. Gunakan jarak bertanda untuk memutar roda. Saat merender film, simpan lintasan absolut atau rekam input dengan langkah waktu tetap.
6. Periksa film dan kontrol manual secara terpisah. Ukur selisih titik tangan, kaki dan roda terhadap target. Uji pintu terhalang, mundur setelah berhenti, dan lompat waktu. Laporkan sudut kamera yang diperiksa, batas pemeriksaan dan interaksi yang masih memakai potongan gambar.
