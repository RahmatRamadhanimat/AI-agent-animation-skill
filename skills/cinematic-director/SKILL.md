---
name: cinematic-director
description: Susun potongan kamera percakapan dua tokoh dari waktu dialog. Gunakan untuk memilih pembicara, reaksi pendengar, sudut bahu dan gambar berdua, terutama saat kamera terus menatap tokoh yang sama.
---
# Menyutradarai percakapan

Tetapkan perubahan yang perlu dilihat penonton. Saat seseorang memberi kabar mengejutkan, coba potong ke penerima kabar sebelum kalimat selesai. Pertahankan sumbu kiri dan kanan sampai ada alasan untuk menyeberang.

1. Baca [naskah](../story-intelligence/SKILL.md) dan gunakan waktu dialog final. Untuk dua tokoh, berikan ID mereka dalam urutan yang sama di semua shot. Siapkan data `fps`, `frames` dan `lines` berisi ID dialog unik, role, start, end serta emotion.
2. Panggil `direct(timeline, roles, options)` dari [sutradara.mjs](scripts/sutradara.mjs). Hasilnya daftar shot dengan batas akhir eksklusif. `minimum` membatasi panjang potongan, `lead` memajukan perpindahan kamera dan `tail` menyisakan penutup berdua. Ketiganya dihitung dalam frame. Dialog singkat dapat tetap berada pada shot sebelumnya.
3. Beri arahan per ID dialog dalam `cues`. Isi `at` untuk awal shot, `subject` untuk melihat pendengar, `shoulder` untuk sudut bahu dan `push` untuk gerak mendekat atau menjauh. Coba [rencana demo](../../examples/v26/rencana.mjs). Jika dua potongan berturut-turut memakai jenis dan sisi yang sama, alat menyatukannya.
4. Serahkan daftar ke [cameraPlan](../cinematic-camera/SKILL.md). Gunakan titik mata kedua tokoh setelah pose diperbarui, atau patokan tetap bila kamera tidak perlu mengikuti anggukan kecil. Untuk properti yang penting, periksa ulang target dan lebar sudut saat benda diangkat.
5. Pasangkan dengan [akting](../emotional-acting/SKILL.md), [cahaya](../mood-lighting/SKILL.md) dan [audit frame](../auto-qc/SKILL.md). Periksa ujung tiap shot, siluet pendengar, keterbacaan harga dan waktu sebelum reaksi. Tinjau [contoh perbandingan](../../docs/v26.md).

Modul ini khusus dua pemeran dan satu jalur dialog tanpa tumpang tindih. Untuk adegan ramai, rancang blok percakapan atau shot tambahan sesuai sumbu dan kepentingan cerita.

## Proyek Rex Studio 4.1

Jika pengguna memilih Studio atau memberi proyek `rex-1`, buka salinan JSON di Studio. Pada storyboard, arahkan percakapan per lokasi agar bidikan dua pemeran tidak terbawa ke adegan solo. Setelah `window.isReady`, gunakan `studio.planScenes({style:'smart'})` untuk meninjau `shots` dan `changed`. Tambahkan `scene` berisi frame awal jika hanya satu adegan yang boleh berubah. Pertahankan waktu dialog, klip dan pose yang disetujui. Tinjau frame saat informasi penting terdengar, ketika pendengar bereaksi dan saat ia mulai menjawab. Jalankan `studio.qc()` setelah memuat hasil. Lihat [panduan sutradara](https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/tree/v4.1.0/studio#smart-cinematic-director-v41) untuk contoh. Alur modul di atas tetap bisa dijalankan tanpa Studio.
