---
name: collision-guard
description: Periksa karakter dan properti yang saling menembus di Three.js, uji lintasan cepat dengan swept AABB, lalu hitung jatuh, pantulan, geseran dan waktu kontak pada permukaan statis.
---
# Menguji kontak dan lintasan

Pakai [bentur.mjs](scripts/bentur.mjs) untuk kotak sejajar sumbu dalam satu ruang set. Satuan meter, detik dan Z ke atas. Gunakan pusat dan ukuran penuh. Beri ID berbeda untuk setiap benda.

1. Susun `solids` dari [denah](../world-builder/SKILL.md). Tambahkan pembatas yang relevan dengan aksi. Buat kotak dengan `box(id,center,size)`. Periksa `overlaps(items,tolerance)` saat mulai. Kontak tanpa kedalaman dianggap aman.
2. Untuk satu pasangan, `penetration(a,b)` mengembalikan `null` atau kedalaman serta vektor `correction` untuk **a**. Setelah memindahkan benda, cek semua pasangan lagi. Jika kontak disengaja, pisahkan kotak anggota tubuh dan batasi pengecualian pada pasangan serta rentang frame itu saja.
3. Periksa gerakan cepat dengan `sweep(a,delta,b)`. Masukkan perpindahan selama langkah tersebut. Nilai `t` berkisar 0–1. Gunakan `move(body,velocity,dt,solids,options)` jika perlu kecepatan dan posisi sesudah benturan.
4. Untuk pemutaran acak gunakan `bake` sekali sebelum render. Lihat [lintasan es](../../examples/v23/lintasan.mjs). `start` ialah frame pelepasan. `substeps` mengatur jumlah langkah per frame. Pilih `bounce` dan `friction` antara nol dan satu. `sleep` membatasi pantulan kecil dalam m/s. Simpan `samples` dan `events` bersama FPS.
5. Sesudah memasang pose tiap frame, ukur `boundsIn(THREE, SET, rig.root, id)`. Cocokkan dengan properti dan karakter lain. Catat frame pertama, ID pasangan, sumbu dan kedalaman. Tinjau gambar sebelum, saat dan setelah kontak. Perbaiki jalur lalu ulangi audit.

Simulasi ini menangani satu kotak bergerak terhadap penghalang statis. Untuk bentuk berongga atau berputar, bagi menjadi beberapa bagian atau gunakan mesin fisika lain. Gunakan kotak manual untuk mesh berkulit dan instans. Pemeriksaan pose per frame tidak menjangkau semua posisi antarsampel. Teruskan waktu kontak ke [efek dan suara](../advanced-vfx/SKILL.md).
