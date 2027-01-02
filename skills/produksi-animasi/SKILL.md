---
name: produksi-animasi
description: Koordinasikan produksi dari ide sampai MP4, konsistensi karakter lintas episode, penyutradaraan dialog, penataan latar, animasi deterministik dan sinkronisasi audio.
---
# Produksi animasi lintas agen

Mulai dari tahap yang diminta. Baca [peta pilihan](../../AGENTS.md) bila proyek belum memiliki mesin. Jika sudah ada proyek, periksa versi terakhir, naskah, aset dan file hasil sebelum mengubah apa pun.

Untuk rute di dalam ruangan, engsel, tangga atau berkendara gunakan [interaksi dunia](../world-interaction/SKILL.md). Untuk set Indonesia, pilih [aset yang tersedia](../asset-library/SKILL.md) dan cocokkan dengan inventaris episode sebelumnya. Untuk lemparan atau karakter yang terpental dari samping, tambahkan [fisika karakter](../character-physics/SKILL.md) pada salinan rig. Untuk adegan fisik, susun [dunia](../world-builder/SKILL.md), hitung [kontak](../collision-guard/SKILL.md), lalu pakai waktu kontak untuk [efek visual dan suara](../advanced-vfx/SKILL.md).

Untuk seri, susun [bekal episode](../series-memory/SKILL.md) sebelum naskah. Jalankan [audit cerita](../continuity-guard/SKILL.md) sebelum mengunci daftar rekaman. Baca [contoh V2.5](../../docs/v25.md).

## Memakai ulang adegan dalam gaya berbeda

Untuk rig `bang-block-v1`, ikuti [V4.3](../../docs/v43.md) dan hubungkan [modul visual](scripts/gaya.mjs) setelah menyiapkan pose serta wajah. Gunakan `--gaya` pada contoh V2.2. Uji shot lebar, reaksi dekat dan interaksi dari arah samping. Tinjau ulang siluet dan tepi layar tiap variasi. Pertahankan waktu dialog dan arah pandang. Gunakan panduan mesin pilihan untuk rig atau dunia dengan geometri berbeda.

Untuk membandingkan desain lintas gaya, ikuti [contoh V4.5](../../docs/v45.md). Gunakan `--koleksi` di demo Kedai Sore bila perlu contoh busana. Untuk tokoh lama periksa pilihan pada `wardrobe` lebih dulu, lalu uji ekspresi dan tampilan samping pada frame dialog yang sama.

Untuk perbedaan ukuran antaraktor, gunakan [profil tubuh V4.4](../../docs/v44.md). Coba `--rig otomatis` bersama `--gaya` di contoh V2.2. Setelah profil berganti, periksa kembali jangkauan sebelum mengunci shot.

## Menentukan ritme

- Untuk komedi pendek, tunjukkan tindakan sehari-hari, satu aturan mustahil, akibat berantai, lalu respons yang justru biasa saja. Misalnya pembeli menyalakan kipas warung, atap ikut terbang, penjual berkomentar soal angka pada sakelar. Biarkan gambar membuktikan keanehan. Gunakan pembuka khas seri hanya bila sesuai.
- Untuk episode 5–8 menit, bangun keinginan tokoh sebelum insiden. Tulis satu akibat yang memaksa tokoh mengambil tindakan di setiap sambungan adegan. Sisakan masalah kecil untuk episode berikutnya setelah konflik utama selesai.
- Contoh susunan awal 100 detik ialah 0–4 detik pemancing, 4–16 konteks, 16–46 eskalasi, 46–73 titik balik, 73–94 akibat, dan 94–100 lelucon terakhir. Geser batas mengikuti rekaman dan ekspresi.
- [Bang Story](../bang-story/SKILL.md) untuk rencana shot. [VoiceStudio](../voicestudio/SKILL.md) untuk uji suara. Minta persetujuan hanya untuk keputusan yang benar-benar belum diambil dan memengaruhi arah proyek, biaya atau publikasi.

## Karakter yang kembali

Gunakan alur [V2.1](../../docs/v21.md) sesuai kebutuhan proyek.

1. Bandingkan pemeran dengan episode acuan memakai [character-dna](../character-dna/SKILL.md). Catat variasi kostum yang disengaja.
2. Blok gerak jalan, arah kepala dan kontak tangan lewat [natural-motion](../natural-motion/SKILL.md). Atur posisi di ruang adegan sebelum memasang kamera.
3. Tentukan siapa yang harus terlihat bereaksi lewat [cinematic-camera](../cinematic-camera/SKILL.md). Uji arah tatapan sebelum dan sesudah potongan.

Simpan satu modul pembuat rig dan satu profil per tokoh. Kunci revisi, proporsi, rambut, warna, aksesori, tinggi mata dan posisi pivot. Buat lembar tampak depan, tiga perempat, samping, dan belakang. Bedakan pemeran melalui siluet serta ritme gerak sejak bentuk dasar. Simpan ekspresi, kostum sementara, dan kerusakan di lapisan terpisah. Periksa ulang setelah mengganti material dan tata cahaya.

Untuk dialog di kamar kos, petakan pintu, garis antartokoh dan posisi kamera. Mulai dengan dua tokoh dan benda yang diperebutkan. Potong ke bahu pembicara untuk melihat reaksi pendengar. Arahkan mata dulu, lanjut kepala, lalu badan. Sisipkan pandangan singkat ke benda, perpindahan berat badan dan jeda dengar. Tokoh tidak perlu terus menghadap kamera. Untuk gestur meraih, ikat properti ke tangan setelah kontak dan pertahankan transformasi dunianya ketika dilepas.

## Set dan efek

Buat denah lantai, lebar lorong dan jarak antarbangunan. Isi tiga lapis perspektif. Periksa tepi set dari semua lintasan kamera, termasuk saat pintu terbuka. Pakai ulang prop kecil dengan variasi terukur. Pastikan tokoh dan grafis tetap terbaca di atas set yang kaya detail.

Bila diminta sinematik, gunakan bayangan lembut, material dengan kekasaran bervariasi, dan tone mapping yang cocok. Beri bloom pada sumber cahaya, bukan seluruh wajah. Guncangan dan pemisahan warna memuncak pada benturan lalu reda. Untuk hit-stop empat frame, bekukan waktu pose pada empat indeks dan tentukan secara terpisah apakah suara atau kilatan tetap berjalan. Posisikan HUD dan teks setelah efek optik.

## Waktu dan suara

Untuk adegan berdialog, ikuti [contoh V2.2](../../docs/v22.md). Cocokkan [profil pemeran](../voice-dna/SKILL.md), pisahkan [teks ucap dan subtitle](../indonesian-voice-director/SKILL.md), lalu gunakan [gerak bibir](../auto-lipsync/SKILL.md) dan [ekspresi wajah](../facial-expression/SKILL.md). Dengarkan hasil setelah menggabungkan klip. Saat mengganti suara, perbarui kurva bibir dan koreksi manual yang terpengaruh.

Buat semua pose, kamera, simulasi, partikel, teks dan kedipan sebagai fungsi waktu. Gunakan seed stabil dan cache fisika yang diperlukan. Hitung frame ke-i pada i/fps dengan indeks pertama 0. Uji urutan maju, mundur dan kembali ke waktu yang sama. Jangan mengandalkan jam komputer. Halaman lokal harus menyediakan `window.setAnimationTime(seconds)` dan `window.isReady = true` sesudah aset siap. Gunakan `window.animationInfo = {width,height,fps,frames}` untuk validasi tambahan.

Pilih satu master audio tanpa memotong ujung kata. Sinkronkan subtitle dan gerak mulut memakai klip terpilih sesudah penyesuaian jeda. Untuk dialog yang direvisi, perbarui juga teks tertanam, SRT, bentuk mulut dan pemicu aksi. Hitung sampel secara absolut dari waktu global. Jangan mengulang musik atau penghitung partikel saat berganti segmen.

## Ekspor

Lihat [perintah render](../../docs/render.md). Gunakan [pemeriksaan animasi](../periksa-animasi/SKILL.md) untuk mengambil sampel setiap adegan dan memeriksa file akhir. Bedakan hasil uji cepat, hasil penuh dan tahap yang belum diuji. Sebutkan berkas hasil, ukuran, durasi dan keputusan kreatif yang perlu ditinjau. Publikasikan hanya ke tujuan yang diminta.

Untuk revisi satu shot, baca [panduan V2.4](../../docs/v24.md). Gunakan [render-optimizer](../render-optimizer/SKILL.md) jika adegan punya fungsi audit dan waktu absolut.

Untuk adegan dua tokoh, coba [alur penyutradaraan V2.6](../../docs/v26.md). Bandingkan dua versi memakai audio yang sama agar perubahan gestur dan waktu potong mudah dinilai.
