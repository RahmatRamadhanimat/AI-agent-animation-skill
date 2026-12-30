---
name: series-memory
description: Susun kembali ingatan seri dari episode yang sudah disetujui. Gunakan ketika meneruskan episode, membuka sesi agen baru, menyusun kartu pemeran tanpa bocoran atau membandingkan draf dengan riwayat resmi.
---
# Ingatan antarepisode

Simpan sumber proyek di folder milik pengguna yang dapat dibuka agen berikutnya. Riwayat percakapan saja tidak cukup untuk menentukan versi episode yang berlaku.

1. Periksa `seri.json` dan folder `episode/` berisi `001.json`, `002.json` dan seterusnya. Jika proyek baru, salin [contoh](../../examples/v25/kedai). Tentukan tujuan, sifat, kebiasaan bicara dan fakta awal berdasarkan naskah. Tandai data yang belum dipastikan sebagai pertanyaan penulis. Pakai ID pemeran yang sama dengan [profil rig](../character-dna/SKILL.md) dan [profil suara](../voice-dna/SKILL.md).
2. Jalankan `python tools/seri.py local/seri --sampai 2 --out output/sebelum-e03` dari akar koleksi. Ganti nomor dan tujuan sesuai proyek. Baca `lanjutan.md` dan telusuri asal detail penting di `memori.json`. Periksa keadaan terakhir, hubungan, persoalan terbuka dan keputusan terdahulu.
3. Untuk seorang pemeran, tambahkan `--tokoh jalu` dan pilih tujuan baru. Bagikan hanya `tokoh.md`. Papan HTML adalah alat penulis yang memuat data lengkap, termasuk draf yang dimasukkan. Periksa sendiri informasi bebas pada deskripsi dan dialog sebelum membagikan berkas.
4. Susun [draf berikutnya](../story-intelligence/SKILL.md) di luar folder episode resmi. Uji dengan `--draf`. Gunakan `draf/proyeksi.json` untuk menilai dampak usulan. Simpan versi yang dipilih pengguna sebagai nomor berikutnya hanya setelah persetujuan. Periksa ulang semua episode setelah revisi cerita lama.
5. Untuk melanjutkan di agen lain, sertakan folder sumber, nomor episode terakhir dan [petunjuk V2.5](../../docs/v25.md). [Pembaca lokal](scripts/ingatan.py) membangun ulang catatan dari berkas tanpa layanan akun.

Jangan mencampur cerita alternatif dengan seri utama. Buat salinan folder untuk jalur alternatif dan pertahankan catatan lama.
