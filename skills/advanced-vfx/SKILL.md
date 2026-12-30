---
name: advanced-vfx
description: Sinkronkan portal, percikan, gelombang kejut, kilatan, getaran kamera dan suara benturan dengan waktu kontak dari simulasi Three.js yang dapat diputar maju atau mundur.
---
# Efek visual dan suara benturan

Gunakan satu waktu kejadian untuk gambar, aksi tokoh dan suara. Baca [contoh adegan](../../examples/v23/adegan.mjs) dan [modul Three.js](scripts/efek.mjs). Simpan waktu dalam detik.

1. Baca `events` dari [simulasi](../collision-guard/SKILL.md). Setiap kontak memuat `at`, `speed`, `point`, `axis` serta `sign`. Gunakan `frame` untuk memilih sampel visual pertama setelah kontak. Jadwalkan suara pada `at` dengan ketelitian sampel.
2. Buat `portalFX(THREE, SET, center, {open,release,seed})` dan `impactFX(THREE, SET, events, {count,seed})` sekali di browser. Gunakan ruang set Z-up yang sama dengan simulasi. Simpan kedua fungsi hasilnya.
3. Di setiap frame panggil kedua fungsi dengan waktu absolut `frame/fps`. Portal memberi intensitas 0–1. Benturan memberi `energy` dan `offset`. Tambahkan offset ke kamera dasar yang dihitung ulang setiap frame. Batasi kilatan agar arah jatuh dan reaksi tokoh tetap terbaca.
4. Untuk efek khusus, gunakan `sampleImpact(hit,t)`, `debris(seed,count)` dan `spark(p,state)`. Tetapkan seed yang sama pada setiap render. Batasi partikel bila adegan memiliki banyak benturan. Serpihan bersifat dekoratif.
5. Untuk demo portal, [dentum.py](scripts/dentum.py) membuat lapisan NumPy lewat `effects(sim,rate)`. Masukkan `portalStart` sebelum tumbukan pertama. Fungsi `mix(path,sim)` menulis ulang salinan WAV mono PCM16 berdurasi sama. Mulai dari master dialog bersih setiap kali mencampur.

Uji lompat waktu dari benturan ke akhir lalu kembali. Pastikan hasil tetap sama, getaran berhenti, pantulan melemah, dan suara penutup terdengar. Jalankan [pemeriksaan demo](../../docs/v23.md) sebelum ekspor.
