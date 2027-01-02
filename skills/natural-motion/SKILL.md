---
name: natural-motion
description: Animasikan gerak tokoh yang luwes dan dapat diputar ulang dari frame mana pun. Gunakan untuk langkah kaki, jalan, lari, pose duduk, napas, sapaan, menoleh, mengangkat benda atau memperbaiki gerakan kaku dan kaki meluncur.
---
# Gerak dan kontak tokoh

Untuk siku dan lutut, pijakan di dua ketinggian dan gerak jatuh dari samping, gunakan [fisika karakter](../character-physics/SKILL.md).

Mulai dengan tiga pose kunci setiap aksi, yaitu antisipasi, kontak dan pemulihan. Tentukan titik tumpu serta sasaran tokoh. Bila tokoh berbicara, gunakan jeda rekaman untuk memberi ruang bagi reaksi pendengar. Bedakan tempo tiap tokoh. Jangan membuat semua orang bergerak serempak.

Untuk proporsi berbeda, pasang [adaptor](scripts/adaptor.mjs) sesuai [panduan V4.4](../../docs/v44.md). Gunakan `bindRig` sebelum pose pertama. Uji panjang langkah pada kaki terpendek. Petakan rotasi lokal dengan `poseBridge` hanya jika sumbu rig tujuan searah.

## Modul gerak

Gunakan [gerak.mjs](scripts/gerak.mjs) bersama [contoh adegan](../../examples/v21/adegan.mjs). Data gerak dihitung dari waktu absolut dalam detik. Koordinat lantai memakai meter dengan Z ke atas, sumbu depan lokal −Y dan sudut dalam radian. `pose` memakai pivot Bang. Untuk rig lain pakai keluaran `travel`, `turn`, `wave` dan buat pemetaan pivot sendiri.

```js
import { travel, turn, pose, wave } from './gerak.mjs';

function keyPose(t) {
  const state = travel(t, {
    start: 0, end: 1.8, from: [-2, 0], to: [-0.8, 0],
    scale: actor.scale, steps: 6
  });
  const look = turn(t, state.yaw, 1.05, 1.8, 0.55);
  state.yaw = look.yaw;
  pose(actor, t, state, {head: look.head, waveR: wave(t, 2, 1.5)});
}
```

- **Jalan dan lari.** Rencanakan jarak dahulu. Biarkan `travel` memilih jumlah langkah atau tentukan `steps`. Target langkah awal dan akhir lebih dekat agar kedua kaki sejajar saat diam. Pilih `run:true` untuk fase melayang dan kurangi durasi agar lajunya sesuai. Jalur contoh lurus di lantai datar. Untuk belokan, rencanakan langkah pendek tambahan. Pada tangga atau rig berlutut gunakan solver yang sesuai.
- **Diam dan duduk.** Gunakan `idle([x,y], yaw)`. Tambahkan `{seat:0.43}` pada opsi `pose` untuk permukaan kursi 43 cm. Ini pose duduk akhir untuk kaki blok lurus. Animasikan transisi turun ke kursi secara terpisah dan cek ruang lutut. Sesuaikan amplitudo napas lewat `breath`, gunakan nol untuk pose beku.
- **Menoleh dan menyapa.** Gunakan `turn` agar kepala bergerak sebelum badan. Jika rig punya kontrol pupil, pindahkan tatapan beberapa frame sebelumnya. `head` relatif terhadap badan. Gunakan `nod` untuk anggukan dan pilih `waveL` atau `waveR` untuk satu tangan. Beri gestur alasan yang terlihat.
- **Mengangkat benda.** Letakkan properti pada induk yang stabil. Atur jalur tangan sampai menyentuh properti dan letakkan kembali di permukaan yang dituju. Panggil `const place = carry(cup, actor.arm_R, 1.2, 2.8, keyPose)` satu kali saat persiapan. Pada setiap frame panggil `keyPose(t)` lalu `place(t)`. Pengikat menghitung ruang lokal tangan saat kontak dan menyimpan pose lepas. Ia mengendalikan matriks properti, tanpa simulasi gravitasi. Untuk benda yang dilempar, lanjutkan dengan lintasan sesudah waktu lepas.

Periksa frame sebelum, saat, dan sesudah pijakan atau sentuhan dari samping. Putar maju, lompat ke shot lain, lalu kembali. Bandingkan posisi ujung kaki, tangan dan properti. Gunakan [kamera](../cinematic-camera/SKILL.md) untuk uji arah gerak dan [pemeriksaan akhir](../periksa-animasi/SKILL.md) untuk hasil ekspor.

Untuk gerakan bahu, anggukan pendengar dan properti yang terus dipegang, baca [emotional-acting](../emotional-acting/SKILL.md).
