---
name: world-builder
description: Susun denah set Three.js bergaya blok, isi toko dan ruangan, jaga jalur aktor tetap bebas, lalu deteksi perabot melayang, zona kosong atau bangunan bertumpuk sebelum render.
---
# Menata set yang hidup

Untuk set Indonesia yang bisa dipakai ulang, periksa [katalog Gang Melati](../asset-library/SKILL.md). Gunakan kotak hasil audit sebagai acuan dimensi. Format inventarisnya berbeda dari denah di bawah.

Untuk ruangan yang bisa dimasuki, uji [interaksi dunia](../world-interaction/SKILL.md) ketika pintu tertutup dan setelah terbuka.

Mulai dari kebutuhan tokoh. Tandai benda yang ia sentuh, jalur masuk, posisi lawan bicara dan bagian latar yang terlihat pada sudut sebaliknya. Sisakan bidang tenang di belakang wajah dan teks.

1. Salin [denah Kedai Sore](../../examples/v23/denah.json) ke proyek. Gunakan meter, urutan koordinat `[x,y,z]` dan Z ke atas. Ruangan membentang dari `-width/2` sampai `width/2`, dari `back-depth` sampai `back`, dengan lantai di nol.
2. Isi `furniture` dengan ID unik, jenis, pusat dan ukuran penuh. Pilihan bawaan ialah `table`, `counter`, `rack`, `plant` dan `stool`. Letakkan pusat Z setinggi separuh perabot. Untuk jenis baru, tambahkan pembentuk geometri dan ukuran pelindungnya di salinan [dunia.mjs](scripts/dunia.mjs).
3. Isi `zones` dengan batas XY berupa `[xmin,ymin,xmax,ymax]` dan jenis wajib di `required`. Pusat barang menentukan zona, batas atas eksklusif. Masukkan lorong dan ruang ayun pintu ke `clear`. Atur deretan toko di `shops` dengan jarak pusat minimal 2,96 m. Tetapkan `seed` agar isi rak konsisten.
4. Panggil `inspect(plan)` untuk mengumpulkan masalah tata letak. Perbaiki juga kesalahan format yang dilempar sebagai pengecualian. Gunakan `layout(plan)` sebelum simulasi. Fungsi ini menolak denah bermasalah dan memberikan `solids` serta `areas`.
5. Di browser, panggil `buildWorld(THREE, SET, plan)` sekali. Gunakan grup set Z-up. Periksa `propCount` untuk menemukan barang yang gagal dibuat. Tinjau rak, etalase seberang, sudut kamera balik, dan siluet tokoh di awal, tengah dan akhir setiap shot.

Jika tokoh menabrak pot, pindahkan pot atau ubah jalur. Jalankan [pemeriksaan kontak](../collision-guard/SKILL.md) lagi untuk setiap pose. Daftar isi zona tidak dapat menilai apakah rak tertutup kepala tokoh atau di luar kamera. Simpan pratinjau bersama denah seperti pada [demo V2.3](../../docs/v23.md).

Untuk menggeser satu perabot dalam batas jarak tertentu, coba [koreksi denah](../auto-fix/SKILL.md) dan audit ulang lintasan karakter.
