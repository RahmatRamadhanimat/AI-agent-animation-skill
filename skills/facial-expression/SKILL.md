---
name: facial-expression
description: Atur ekspresi wajah animasi blok dengan kedipan, arah mata, alis dan bentuk mulut per frame. Gunakan ketika tokoh berbicara atau mendengarkan, bereaksi kaget, tersenyum atau berpindah fokus.
---
# Ekspresi dan reaksi

Tentukan perubahan ekspresi dari apa yang tokoh baru dengar atau lihat. Biarkan satu reaksi muncul sebelum jawaban dimulai. Kontras yang efektif dalam [contoh kedai](../../examples/v22/adegan.mjs) ialah penjual menyebut harga dengan tenang lalu menaikkan satu alis ketika pembeli terkejut.

## Pasang pada tokoh

Gunakan [wajah.mjs](scripts/wajah.mjs) dan hasil [auto-lipsync](../auto-lipsync/SKILL.md). Untuk rig Bang dengan [profil V2.1](../character-dna/SKILL.md), panggil `attachFace` sekali setelah membuat avatar. Setiap karakter mendapat tekstur kanvas sendiri. Bentuk kepala, warna kulit, rambut, jenis alis, kacamata dan bintik wajah tetap mengikuti profil.

```js
import {attachFace, sampleFace} from './wajah.mjs';
const draw = attachFace(actor);
function setFace(frame) {
  const state = sampleFace(timeline, actor.identity.id, frame, {
    blinks: [15, 87, 142], look: 0.42
  });
  draw(state);
}
```

- Panggil setelah pose, sebelum render. Hentikan pemanggilan `kit.setExpr` pada avatar yang sama agar atlas lama tidak menggeser tekstur wajah. Untuk rig lain pakai `sampleFace` saja dan petakan hasilnya ke kontrol mata, mulut dan alis rig tersebut.
- `look` berkisar dari −1 ke 1 pada bidang wajah. Cocokkan tandanya dengan arah tokoh di adegan. Arahkan mata lebih dulu, kemudian lanjutkan dengan [gerak kepala](../natural-motion/SKILL.md).
- `blinks` berisi frame puncak kedipan. Beri tiap tokoh jadwal berbeda. Pertahankan mata terbuka saat penonton perlu menangkap ekspresi terkejut.
- `mood` opsional mengganti ekspresi, misalnya `'kaget'` sesaat sebelum dialog. Tanpa opsi ini, ekspresi mengikuti dialog aktif atau kembali netral. Perubahan suasana hati tidak membuka mulut tokoh yang sedang mendengarkan.
- Gerakkan kamera untuk menunjukkan perubahan alis dan mata secara jelas. Bandingkan awal, tengah dan akhir suku kata dengan layar ponsel. Uji lompat waktu untuk memastikan satu frame tetap sama setelah diputar mundur.

Untuk mencampur ekspresi dan menunda respons pendengar, gunakan [emotional-acting](../emotional-acting/SKILL.md). Penggambar wajah mendukung tambahan opsional `lookY`, `browBias` dan `smirk`. Lihat [demo penyutradaraan](../../docs/v26.md).
