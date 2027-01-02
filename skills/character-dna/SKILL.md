---
name: character-dna
description: Jaga desain dan proporsi tokoh saat berganti adegan atau episode. Gunakan saat membuat pemeran berulang, mencocokkan rig atau melacak perubahan rambut, aksesori, skala, tekstur dan pakaian.
---
# Identitas karakter

Mulai dari rig atau lembar karakter terakhir yang disetujui. Pertahankan berkas sumber dan nama tokohnya. Bila ada beberapa versi, cocokkan dengan episode yang disebut pengguna. Jangan mengarang ulang desain dari nama saja.

Untuk perubahan desain khusus satu gaya, simpan `wardrobe` sejajar dengan `actor`. Lihat [koleksi V4.5](../../docs/v45.md). Baca desain efektif dengan `lookFor(tokoh, gaya)` dari [modul variasi](scripts/variasi.mjs). Jaga nama, profil suara dan desain dasar. Simpan semua variasi saat membawa tokoh ke episode baru.

Untuk variasi tubuh pada proyek rex-1, simpan `rigSpec` di objek tokoh di luar `actor`. Gunakan [profil V4.4](../../docs/v44.md) yang sama saat tokoh kembali. Catat pilihan otomatis jika proporsi memang boleh berubah mengikuti gaya.

## Membuat pemeran

1. Pisahkan **identitas tetap** seperti tinggi, siluet, warna kulit, rambut, skala, aksesori dan versi rig dari **keadaan adegan** seperti posisi tubuh, ekspresi, debu dan cedera. Simpan rig di satu tempat dan impor untuk setiap shot.
2. Untuk rig [Bang Animation Roblox](../bang-animation-roblox/SKILL.md), salin profil [Jalu](../../examples/v21/jalu.json) atau [Nara](../../examples/v21/nara.json) ke folder proyek. Tentukan ID yang stabil, revisi positif, seed dan warna heksadesimal enam digit. Skala 1 memakai torso lebar 0,5 m dan kaki 0,5 m. Lihat pilihan rambut dan aksesori di [skema profil](scripts/profil.mjs). Skema ini khusus `bang-block-v1`. Bila pengguna memberikan rig sendiri, simpan spesifikasinya dan tulis adaptor untuk rig tersebut.
3. Panggil `spawn(kit, ct, data)` dalam adegan. `kit` berasal dari `createAvatarKit`, dan `ct` adalah modul `codetex.js`. Fungsi ini membangun rambut, wajah, pakaian, dan sepatu dari profil yang sama pada setiap pemanggilan. `rig.identity` menyimpan salinan yang dilindungi dari perubahan. Atur ekspresi terpisah melalui `kit.setExpr`. Lihat [adegan lengkap](../../examples/v21/adegan.mjs).
4. Buat tampak depan, tiga perempat, samping dan belakang dalam cahaya netral. Bandingkan tinggi mata, bentuk wajah, aksesori dan warna dengan acuan. Uji satu frame pada pencahayaan akhir. Profil yang sama masih dapat terlihat berbeda bila pencahayaan atau lensa berubah.

## Menjaga konsistensi lintas episode

Dari akar repositori, siapkan folder `local/` lalu jalankan dengan Node.js 18+. Gunakan daftar pemeran yang sama untuk kedua perintah.

```bash
node skills/character-dna/scripts/cek.mjs kunci local/pemeran-r1.json examples/v21/jalu.json examples/v21/nara.json
node skills/character-dna/scripts/cek.mjs periksa local/pemeran-r1.json examples/v21/jalu.json examples/v21/nara.json
```

- `kunci` merekam profil dan sidik berkas JavaScript pembuat rig di repositori ini. Berkas yang sudah ada tidak ditimpa. Simpan kunci bersama revisi produksi.
- `periksa` melaporkan jalur spesifik seperti `cast.nara.face.glasses` atau `rig.avatar.js` dan keluar dengan kode gagal bila ada perubahan. Urutan tokoh boleh berbeda. Untuk episode dengan pemeran berbeda, gunakan kunci terpisah per tokoh.
- Jika perubahan sengaja dibuat permanen, naikkan `revision` dan buat kunci baru. Simpan revisi lama. Untuk kostum satu adegan, simpan variasinya terpisah dan periksa kapan kostum itu harus kembali.
- Pemeriksaan berkas membaca pustaka asal di repositori. Jika salinan proyek mengubah kodenya, bandingkan pula direktori `lib/` salinan dengan aslinya. Sidik berkas tidak memeriksa piksel, shader eksternal atau suara.

Lanjut ke [gerakan](../natural-motion/SKILL.md), [kamera](../cinematic-camera/SKILL.md), atau [arahan suara](../voicestudio/SKILL.md).
