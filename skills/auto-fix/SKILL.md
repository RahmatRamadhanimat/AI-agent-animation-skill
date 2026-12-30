---
name: auto-fix
description: Perbaiki subjek terpotong, subtitle terlalu rendah atau satu perabot melayang di salinan proyek animasi. Gunakan ketika diminta memperbaiki temuan audit dan ukur lagi hasilnya sebelum ekspor.
---
# Koreksi yang dapat ditinjau

Baca [temuan audit](../auto-qc/SKILL.md) dan pertahankan rancangan adegan. Pastikan jenis bidikan, subjek dan kontak yang memang disengaja sudah benar. Simpan sumber, daftar perubahan dan hasil setelah perbaikan secara terpisah.

- **Kamera dan subtitle.** Tambahkan `--fix` pada [alat audit](../../tools/qc_v24.py). [Korektor](scripts/koreksi.py) memilih satu faktor zoom untuk seluruh shot supaya kamera tidak berkedut. Ia mengizinkan pengurangan zoom sampai 35% dan menaikkan subtitle paling jauh 16% tinggi gambar. Satu putaran diikuti pemeriksaan ulang setiap frame.
- **Perabot.** Jalankan `node skills/auto-fix/scripts/denah.mjs local/denah.json monstera local/denah-baru.json 0.25` untuk mencari posisi legal dalam jarak 25 cm. Ganti nama dan batas gerak sesuai izin artistik. Alat menguji kandidat di lantai, dekat tepi penghalang dan batas ruang. Ia mempertahankan keanggotaan zona, memeriksa seluruh [denah](../world-builder/SKILL.md) dan hanya menulis berkas baru. Hitung ulang lintasan dan audit pose setelah memasang denah.
- **Masalah tersisa.** Untuk objek hilang, lensa menembus subjek, tabrakan tokoh atau perubahan besar, periksa sumber. Jangan menghapus objek dari daftar fokus atau menonaktifkan pemeriksaan. Penanganan otomatis berhenti bila audit akhir gagal.

Bandingkan gambar sebelum dan sesudah. Pastikan komedi, arah mata, ruang judul dan objek di belakang tokoh masih sesuai. Lihat [contoh V2.4](../../docs/v24.md) untuk mengulang pengujian.
