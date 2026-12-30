---
name: blender-roblox
description: Periksa rig, tulang, timeline dan perpindahan animasi antara Blender dan Roblox Studio lewat RBXMonkey dari Cautioned.
---
# Blender dan Roblox Studio

Gunakan [rilis RBXMonkey](https://github.com/Cautioned/Blender-Animations-Plugin/releases) dan [plugin Studio](https://create.roblox.com/store/asset/16708835782/). Versi add-on 3.1.3 yang ditinjau meminta Blender 4.2 atau lebih baru. Cocokkan versi dengan sistem operasi, khususnya dependensi biner. Kedua aplikasi harus tersedia untuk sinkronisasi langsung.

1. Kerjakan salinan rig. Di Blender, pilih armature dan Action yang benar. Catat frame awal/akhir, FPS efektif, skala, orientasi sumbu, nama root dan tulang yang menggerakkan kamera. Jalankan `blender -b salinan.blend --python-exit-code 1 --python skills/blender-roblox/scripts/rig.py -- --out output/rig.json`. Laporan tetap dapat dibuat tanpa mengaktifkan add-on.
2. Di panel N → RBXMonkey, aktifkan server lokal saat dibutuhkan. Cocokkan port loopback bawaan 31337 dengan tab Blender Sync di Studio. Periksa bahwa nama armature yang disediakan `GET http://127.0.0.1:31337/list_armatures` cocok. Matikan sinkronisasi langsung saat memperbaiki konflik.
3. Uji empat pose pada salinan karakter, termasuk netral, siku ditekuk, kaki menapak, dan kepala berputar ke lawan bicara. Gunakan **Import from Blender**. Periksa kesesuaian bone/Motor6D, pengaruh root motion, faktor skala dan easing. Uji pula satu titik di antara keyframe.
4. Saat perpindahan berhasil, ekspor rentang penuh. Blender menyertakan frame akhir. Untuk 3.000 frame mulai 1, atur 1–3.000. MP4 dimulai dari indeks nol. Bandingkan pose dan kontak pada waktu yang sama.
5. Bila hanya tersedia Blender, serahkan laporan dan file lokal. Sebutkan bahwa perpindahan ke Studio belum diuji. Jangan unggah rig atau terbitkan aset saat hanya diminta menguji.

Batas laporan mencakup waktu, skala, nama tulang dan pose dasar. Untuk penetrasi tubuh, gunakan volume sederhana di tangan dan properti serta [pemeriksaan frame](../periksa-animasi/SKILL.md). Kode add-on tetap di proyek asal dengan ketentuan GPL yang disertakan.

## Cek ekspor biner lokal

Saat server RBXMonkey aktif di Blender, jalankan perintah pertama untuk membaca nama armature. Sesuaikan nama pada perintah kedua dengan hasil pertama.

```bash
python skills/blender-roblox/scripts/sinkron.py
python skills/blender-roblox/scripts/sinkron.py --rig "Rig Utama" --out local/animasi.bin
```

Tambahkan `--port` bila port diubah. File biner merupakan respons asli add-on untuk memeriksa ekspor. Gunakan alur **Import from Blender** di Studio untuk menguji pemetaan dan gerak karakter.
