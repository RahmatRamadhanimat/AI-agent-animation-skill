---
name: emotional-acting
description: Gerakkan mata, alis, kepala, bahu dan tangan sesuai emosi pada rig Three.js. Gunakan untuk menghidupkan pendengar tanpa menggerakkan bibirnya serta menjaga pegangan benda saat lengan bergerak.
---
# Akting pembicara dan pendengar

Baca [kartu tokoh](../series-memory/SKILL.md) bila tersedia. Pilih apa yang ia perhatikan, kapan ia paham, dan apa yang ia coba sembunyikan. Tentukan satu gestur utama per momen. Jaga bibir mengikuti rekaman.

1. Susun timeline dengan [auto-lipsync](../auto-lipsync/SKILL.md). Ambil `sampleFace` dari [facial-expression](../facial-expression/SKILL.md) dan `actorTrack` dari [akting.mjs](scripts/akting.mjs).
2. Buat satu fungsi per pemeran dengan `actorTrack(sampleFace, timeline, role, {side, rest, blinks, beats})`. Pilih `side` 1 untuk pandangan ke kanan layar dan −1 ke kiri. Isi `blinks` dengan frame puncak kedip. Setiap isyarat memiliki `at`, `end`, `mood` dan nilai opsional `look` serta `down` antara −1 dan 1. Prioritas isyarat yang berimpit mengikuti urutan daftar.
3. Ambil sampel berdasarkan frame absolut. Perubahan alis dan mata lebih awal daripada dada. Pendengar mengangguk singkat setelah lawan bicara mulai. Variasikan ritme di jeda yang panjang dengan isyarat terpisah. Kirim `face` ke penggambar wajah, `lean` dan `nod` ke [pose tubuh](../natural-motion/SKILL.md), lalu tambahkan `tilt` ke rotasi leher. Gunakan `arm` sebagai bobot untuk tangan bebas.
4. Untuk properti yang terus dipegang, jadikan pusat grup properti sebagai titik genggam. Buat `grip(THREE, lengan, properti, titikLokal)` sekali. Panggil hasilnya dengan yaw, pitch dan roll dalam radian setelah pose setiap frame. Tinjau sisi jari dan arah baca. Untuk mengambil lalu meletakkan benda, pakai `carry` dari natural-motion.
5. Uji saat mulut tertutup, tangan terangkat, benda turun dan frame dicari mundur. Periksa muka kedua tokoh terhadap properti, terutama saat memutar papan. Lihat [demo](../../docs/v26.md).

Ini animasi prosedural untuk rig blok. Jari yang membungkus pegangan pada demo dibuat sebagai bagian geometri properti. Pengikat tidak memecahkan posisi siku atau kontak tiap ruas jari.
