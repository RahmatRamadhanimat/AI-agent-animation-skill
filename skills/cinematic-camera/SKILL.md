---
name: cinematic-camera
description: Rancang percakapan dua tokoh dengan kamera sinematik, arah pandang yang konsisten, aturan 180 derajat, shot lewat bahu, reaksi, gerak mendekat dan kedalaman fokus. Gunakan saat tokoh terlalu sering menghadap kamera atau posisi kanan-kiri membingungkan.
---
# Kamera dialog dan reaksi

Tentukan apa yang harus disadari penonton pada setiap potongan. Mulai dari gambar dua tokoh dan benda utama. Saat tokoh A bicara, arahkan wajahnya ke B. Pilih kapan penonton perlu melihat reaksi B, lalu potong pada gerak atau jeda yang mendukung reaksi itu.

## Menempatkan kamera

Gunakan [kamera.mjs](scripts/kamera.mjs). Masukkan titik mata kedua tokoh dalam koordinat set Bang, Z ke atas. Urutan A dan B harus tetap sama, termasuk ketika pembicara berganti. Opsi `side` bernilai 1 atau −1 untuk memilih sisi garis percakapan. Bila sengaja menyeberang, tunjukkan perpindahan orientasi dalam gambar lebar lalu mulai rencana baru.

| Jenis | Subjek utama | Penggunaan |
|---|---|---|
| `pair` | A dan B | Kenalkan posisi atau perlihatkan akibat aksi |
| `over-a` | B lewat bahu A | Tunjukkan tanggapan B |
| `over-b` | A lewat bahu B | Kembali ke tindakan A |
| `reaction-a` atau `reaction-b` | Wajah yang dipilih | Sisakan waktu untuk perubahan ekspresi |

```js
import { cameraPlan, applyCamera } from './kamera.mjs';
const sample = cameraPlan([
  {start:0, end:48, kind:'pair'},
  {start:48, end:90, kind:'over-a', push:0.06},
  {start:90, end:120, kind:'reaction-a'}
], 120);

function aim(frame, eyeA, eyeB) {
  const s = sample(frame, eyeA, eyeB, {aspect:camera.aspect, side:1});
  applyCamera(camera, s, bokehPass);
}
```

- Waktu shot memakai frame awal inklusif dan akhir eksklusif. `push` positif mendekat dan negatif menjauh. Mulai dari gerak kecil. `cameraPlan` menolak celah, tumpang tindih, dan timeline yang tidak lengkap.
- `applyCamera` mengubah koordinat set Bang ke dunia Three.js Y-up, lalu memperbarui FOV, arah, dan jarak fokus. Hilangkan argumen ketiga jika tidak memakai `BokehPass`. Bila fokus berpindah ke benda, hitung ulang jarak benda. Jaga mata tetap tajam dan kurangi blur di gambar lebar.
- `checkSide(eyeA, eyeB, posisi, side)` memeriksa kamera kustom. Untuk gerak sepanjang kurva, cek setiap frame termasuk setelah guncangan. Titik mata berimpit secara horizontal perlu diblok ulang.
- Uji kedua sisi potongan. Bahu latar depan boleh terpotong secara sengaja. Pastikan wajah utama, tangan yang beraksi dan teks terhindar dari tepi serta halangan. Penempatan berbasis dua titik mata hanya perkiraan komposisi. Cek proyeksi seluruh subjek di rasio akhir dengan [periksa-animasi](../periksa-animasi/SKILL.md).

Lihat [adegan Kedai Sore](../../examples/v21/adegan.mjs) untuk dua kamera lewat bahu dan perubahan fokus dengan [gerakan tokoh](../natural-motion/SKILL.md).

Gunakan [cinematic-director](../cinematic-director/SKILL.md) untuk menghasilkan daftar potongan dari dialog yang sudah diberi waktu.
