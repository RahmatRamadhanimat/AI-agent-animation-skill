---
name: character-physics
description: Atur pijakan, lutut dan siku dengan inverse kinematics, pegang atau lempar properti, deteksi kaki tersandung dan hitung ragdoll setelah tokoh terpental. Gunakan untuk animasi blok dengan gerak dari samping, kontak kaki melayang atau tangan menembus bola.
---
# Fisika karakter blok

Gunakan [contoh Bola Balik](../../docs/v28.md) untuk rig Bang dan [modul fisika](scripts/fisika.mjs) untuk perhitungan tanpa browser. Pertahankan rig pengguna dan simpan perubahan pada salinan adegan.

1. Tandai titik pertama tangan menyentuh properti, frame lepas, sasaran, permukaan tanah dan bidang benturan. Tetapkan meter, detik dan FPS. Untuk modul ini X set adalah arah maju, Z ke atas, dan Y jalur samping. Susun gerakan sebagai fungsi nomor frame absolut.
2. Pasang [adaptor ruas](scripts/ruas.mjs) satu kali sesudah membangun rig `bang-block-v1`. Bila rig sudah memiliki sendi, petakan sudut modul langsung ke pivot rig itu. Jangan memanggil `pose` sesudah adaptor menerapkan pose pada frame yang sama.
3. Ambil koordinat kaki dari [langkah](../natural-motion/SKILL.md) atau `leap`. Hitung `plant` dengan dua titik sol sepatu. Pertahankan posisi kaki penopang selama ayunan. Jika jangkauan kurang, ubah jalur atau tambah langkah. Periksa target dan `miss` pada `solveIK` atau `reachBall` sebelum menyetujui kontak.
4. Untuk bola, tentukan posisi pusat sejauh satu radius dari ujung telapak. Pertahankan jarak itu sampai frame lepas. Panggil `toss` dengan `bake` dari [collision-guard](../collision-guard/SKILL.md) untuk menyatukan pose diam, dibawa dan terlempar. Gunakan `events` untuk bunyi pantulan, bukan perkiraan waktu visual.
5. Jalankan `trip` pada lintasan dua telapak dengan penghalang statis. Untuk impuls langsung gunakan `fall`. Cocokkan pose pertama ragdoll dengan pose pra-benturan. Atur tanda putaran dari sisi pukulan. Periksa kontak rambut dan alas kaki setelah pemetaan dari titik ke mesh, seperti fungsi `settle` di [contoh](../../examples/v28/adegan.mjs).
6. Putar perlahan di sekitar kontak, jalankan `window.audit()` di demo lalu bandingkan hasil sesudah lompat waktu mundur. Periksa juga siluet, penopang benda, arah pandang, bagian tubuh saling menembus dan objek di luar bidang gerak. Proksi dua dimensi tidak menyelesaikan tabrakan seluruh mesh tiga dimensi.

## Kontak tangan di Rex Studio 4.2

Untuk proyek `rex-1` dengan Studio, lihat [contoh interaksi](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/tree/v4.2.0/studio#smart-character-interaction-v42). Tentukan kapan gerak meraih dimulai, kapan telapak menyentuh dan kapan benda berpindah. Periksa kedua sisi objek pada frame perpindahan. Bandingkan pemegang lewat `studio.physics(f).interactions` satu frame sebelum dan sesudah. Uji `studio.checkHands()` dan `studio.qc()` pada salinan. Jika lengan tidak sampai, dekatkan bahu atau pindahkan benda. Pertahankan dimensi rig. Geser waktu maju lalu mundur untuk memastikan pemilik dan posisi benda tidak bergantung pada urutan pemutaran.
